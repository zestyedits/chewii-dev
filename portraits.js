// Small articulated layers in the original portraits' pixel coordinates.
(() => {
  const habitat = document.querySelector('#spiderStage .habitat');
  if (!habitat) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const poses = {
    dart: {
      face: [227, 158, 67, 49],
      eyes: [[212, 157, 12], [243, 157, 12], [189, 149, 5.6], [266, 149, 5.6]],
      legs: [[[141, 170], [134, 228], [143, 281]], [[310, 170], [323, 227], [317, 278]]],
      width: 17, lag: 98, blink: 168, first: 2800
    },
    weaver: {
      face: [252, 168, 85, 64],
      eyes: [[232, 168, 15.6], [272, 168, 15.6], [204, 157, 7.5], [300, 157, 7.5]],
      legs: [[[141, 196], [126, 286], [138, 367]], [[361, 196], [376, 286], [366, 367]]],
      width: 21, lag: 148, blink: 208, first: 5200
    }
  };

  // Prepare feathered layers once. Frames only composite the moving pieces.
  function layer(image, x, y, width, height, outline) {
    const piece = document.createElement('canvas');
    piece.width = width;
    piece.height = height;
    const ctx = piece.getContext('2d');
    ctx.translate(-x,-y);
    ctx.filter = 'blur(3px)';
    outline(ctx);
    ctx.filter = 'none';
    ctx.globalCompositeOperation = 'source-in';
    ctx.drawImage(image,0,0);
    return { piece, x, y };
  }

  function segment(image, start, end, radius) {
    const pad = radius + 12;
    const part = layer(image, Math.min(start[0],end[0])-pad, start[1]-pad,
      Math.abs(end[0]-start[0])+pad*2, end[1]-start[1]+pad*2, ctx => {
        ctx.beginPath();
        ctx.moveTo(...start);
        ctx.lineTo(...end);
        ctx.lineWidth = 2*radius;
        ctx.lineCap = 'round';
        ctx.stroke();
      });
    const angle = Math.atan2(end[1]-start[1],end[0]-start[0]);
    return (ctx, from, to) => {
      ctx.save();
      ctx.translate(...from);
      ctx.rotate(Math.atan2(to[1]-from[1],to[0]-from[0])-angle);
      ctx.drawImage(part.piece,part.x-start[0],part.y-start[1]);
      ctx.restore();
    };
  }

  function frontLeg(image, [hip, knee, toe], width) {
    const upper = segment(image,hip,knee,width);
    const lower = segment(image,knee,toe,width-2);
    return (ctx, amount) => {
      // The ankle flexes around the planted toe, with overlap at the joint.
      const joint = [knee[0]+amount*width*.25,knee[1]-Math.abs(amount)*1.3];
      upper(ctx,hip,joint);
      lower(ctx,joint,toe);
    };
  }

  function eye(ctx, image, [x,y,r], gazeX, gazeY, blink) {
    ctx.save();
    ctx.translate(x,y);
    ctx.beginPath();
    ctx.ellipse(0,0,r,r*1.03,0,0,Math.PI*2);
    ctx.clip();
    // Shift the reflection within the fixed rim. Keep the original dark edge.
    const scale = 1 + Math.hypot(gazeX,gazeY)*.17;
    ctx.save();
    ctx.translate(gazeX*r*.19,gazeY*r*.15);
    ctx.scale(scale,scale);
    ctx.drawImage(image,-x,-y);
    ctx.restore();
    if (blink > 0) {
      const seam = r*.14;
      const lid = ctx.createLinearGradient(0,-r,0,r);
      lid.addColorStop(0,'#12171e');
      lid.addColorStop(.36,'#29313b');
      lid.addColorStop(.7,'#171e26');
      lid.addColorStop(1,'#0a0f14');
      ctx.fillStyle = lid;
      ctx.strokeStyle = '#070c10';
      ctx.lineWidth = 1.4;
      for (const side of [-1,1]) {
        const edge = seam*blink + side*r*1.24*(1-blink);
        ctx.beginPath();
        ctx.moveTo(-r,edge);
        ctx.quadraticCurveTo(0,edge-r*.24,r,edge);
        ctx.lineTo(r,side*r*1.1);
        ctx.lineTo(-r,side*r*1.1);
        ctx.fill();
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  const spiders = [];
  let visible = false;
  const enabled = () => visible && !document.hidden && !reduced.matches;
  function attach(button) {
    const image = button.querySelector('img');
    const pose = poses[button.dataset.spiderPick];
    const [cx,cy,rx,ry] = pose.face;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    canvas.setAttribute('aria-hidden','true');
    canvas.className = 'portrait-motion';
    const head = layer(image,cx-rx-10,cy-ry-10,rx*2+20,ry*2+20,c => {
      c.beginPath();
      c.ellipse(cx,cy,rx,ry,0,0,2*Math.PI);
      c.fill();
    });
    const legs = pose.legs.map(leg => frontLeg(image,leg,pose.width));
    image.after(canvas);

    let frame = 0, timer = 0, last = 0;
    let nextBlink, nextStep, side;
    const tiltDuration = 800;
    let tappedAt = -Infinity, direction = 0;
    let x = 0, y = 0, targetX = 0, targetY = 0;
    const ease = t => t*t*(3-2*t);
    function draw(now) {
      frame = 0;
      if (!enabled()) return;
      const dt = Math.max(0,Math.min(45,now-last));
      last = now;
      const follow = 1-Math.exp(-dt/pose.lag);
      x += (targetX-x)*follow;
      y += (targetY-y)*follow;

      const phase = (now-nextBlink)/pose.blink;
      const blink = phase < 0 || phase > 1 ? 0 :
        ease(Math.min(1,phase/.38,(1-phase)/.53));
      const step = (now-nextStep)/780;
      // A short lean, a pause, then a slower return to the resting pose.
      const tap = Math.max(0, (now-tappedAt)/tiltDuration);
      const tilt = tap < 1 ? direction*ease(Math.min(1,tap/.27,(1-tap)/.6)) : 0;
      ctx.clearRect(0,0,canvas.width,canvas.height);
      ctx.drawImage(image,0,0);
      if (step > 0 && step < 1) {
        const flex = Math.sin(Math.PI*ease(step));
        legs[side](ctx,side ? flex : -flex);
      }
      ctx.save();
      ctx.translate(cx+rx*(x*.063+tilt*.022),cy+ry*(y*.046-Math.abs(tilt)*.024));
      ctx.rotate(x*.023+tilt*.078);
      ctx.translate(-cx,-cy);
      ctx.drawImage(head.piece,head.x,head.y);
      for (const point of pose.eyes) eye(ctx,image,point,x+tilt*.25,y,blink);
      ctx.restore();
      canvas.hidden = false;
      image.style.visibility = 'hidden';

      if (phase >= 1) nextBlink = now+4300+Math.random()*4800;
      if (step >= 1) {
        side = 1-side;
        nextStep = now+7000+Math.random()*6400;
      }
      if (Math.abs(x-targetX)+Math.abs(y-targetY) > .001 ||
          tap < 1 || now >= nextBlink || now >= nextStep) {
        frame = requestAnimationFrame(draw);
      } else {
        timer = setTimeout(wake, Math.max(0, Math.min(nextBlink,nextStep)-now));
      }
    }
    function wake() {
      if (!enabled() || frame) return;
      clearTimeout(timer);
      frame = requestAnimationFrame(draw);
    }
    function look(pointer) {
      if (!enabled()) return;
      if (pointer) {
        const box = image.getBoundingClientRect();
        const dx = pointer.clientX - box.left - cx*box.width/canvas.width;
        const dy = pointer.clientY - box.top - cy*box.height/canvas.height;
        const distance = Math.hypot(dx,dy,box.width*.48);
        targetX = dx/distance;
        targetY = dy/distance;
      } else {
        targetX = targetY = 0;
      }
      wake();
    }
    function sync() {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      frame = 0;
      tappedAt = -Infinity;
      canvas.hidden = true;
      image.style.visibility = '';
      x = y = targetX = targetY = 0;
      if (!enabled()) return;
      last = performance.now();
      nextBlink = last+pose.first+Math.random()*900;
      nextStep = last+pose.first+1700+Math.random()*1300;
      side = Math.random()<.5 ? 0 : 1;
      wake();
    }
    // Wait for a completed tap so scrolling across a portrait does nothing.
    button.addEventListener('click', event => {
      if (!enabled()) return;
      const now = performance.now();
      const touch = event.pointerType === 'touch' || event.pointerType === 'pen' ||
        (!event.pointerType && event.detail > 0 && matchMedia('(pointer: coarse)').matches);
      if (touch) {
        if (now-tappedAt < tiltDuration) return;
        const box = image.getBoundingClientRect();
        const dx = event.clientX-box.left-cx*box.width/canvas.width;
        direction = Math.abs(dx) > box.width*.06 ? Math.sign(dx) : (pose === poses.dart ? 1 : -1);
        tappedAt = now;
        targetX = targetY = 0;
      } else if (nextStep > now+600) {
        nextStep = now+170;
      }
      wake();
    });
    spiders.push({look,sync});
    sync();
  }

  for (const button of habitat.querySelectorAll('[data-spider-pick]')) {
    const image = button.querySelector('img');
    if (image.complete && image.naturalWidth) attach(button);
    else image.addEventListener('load',()=>attach(button),{once:true});
  }
  const sync = () => spiders.forEach(s=>s.sync());
  const rest = () => spiders.forEach(s=>s.look(null));
  window.addEventListener('pointermove', event => {
    if (event.pointerType !== 'touch' && enabled()) spiders.forEach(s=>s.look(event));
  },{passive:true});
  document.documentElement.addEventListener('pointerleave',rest);
  window.addEventListener('blur',rest);
  document.addEventListener('visibilitychange',sync);
  reduced.addEventListener('change',sync);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries=>{
      visible = entries[entries.length-1].isIntersecting;
      sync();
    }).observe(habitat);
  } else {
    visible = true;
    sync();
  }
})();
