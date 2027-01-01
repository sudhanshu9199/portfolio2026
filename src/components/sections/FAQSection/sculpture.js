import { CatmullRomCurve3, Euler, Matrix4, Quaternion, Vector3 } from "three";
import gsap from "gsap";

// Each pose uses the same 96 contours. Interpolate their 3D vertices so even
// an interrupted transition starts from exactly the silhouette on screen.
const layers = 96;
const sides = 36;
const stride = sides * 3;
const size = layers * stride;
const { sin, cos, PI } = Math;
const v = (x, y, z = 0) => new Vector3(x, y, z);
const path = points => new CatmullRomCurve3(points.map(p => v(...p)));
const hook = path([[-.51,.34,.12],[-.41,.57,.03],[-.09,.7,-.13],
  [.28,.66,-.08],[.5,.43,.1],[.44,.18,.2],[.14,-.01,.1],[0,-.16,0],[0,-.28,-.08]]);
const curl = path([[.54,.51,-.18],[.04,.68,-.4],[-.6,.46,.02],[-.48,.2,.42],
  [.33,-.09,.24],[.6,-.41,-.2],[.1,-.61,-.32],[-.55,-.66,.21]]);
const nodes = [v(-.62,.35),v(.05,.66,.1),v(.66,.17,-.1),v(.39,-.53,.15),
  v(-.4,-.56,-.12),v(0,.01,.22)];
const edges = [[0,1],[1,2],[2,3],[3,4],[4,0],[0,5],[1,5],[2,5],[3,5],[4,5]];
const up = v(0,1);
const facing = v(0,0,1);

function contour(out, i, center, rotation, radius, depth = radius, power = 1) {
  const point = new Vector3();
  const round = a => Math.sign(a) * Math.abs(a) ** power;
  for (let j = 0; j < sides; j++) {
    const a = 2 * PI * j / sides;
    point.set(round(cos(a)) * radius, round(sin(a)) * depth, 0)
      .applyQuaternion(rotation).add(center).toArray(out, i * stride + 3 * j);
  }
}

function ribbon(out, i, curve, t, spread, radius) {
  const tangent = curve.getTangentAt(t);
  const tilt = v(0,0,1).applyAxisAngle(up, spread * sin(t * 7));
  const side = tangent.clone().cross(tilt).normalize();
  const normal = side.clone().cross(tangent);
  const q = new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(normal,side,tangent));
  q.multiply(new Quaternion().setFromEuler(new Euler(spread * cos(t * 5), .06, t * 3.8)));
  contour(out, i, curve.getPointAt(t), q, radius, radius * .78, .78);
}

function sphere(out, i, center, t, radius) {
  const normal = v(.44,.85,.28).normalize();
  const y = 2 * t - 1;
  contour(out, i, center.clone().addScaledVector(normal, y * radius),
    new Quaternion().setFromUnitVectors(facing, normal), radius * Math.sqrt(1 - y*y));
}

function airplane(out, i) {
  // Two folded wings and two central fins converge at a common nose.
  const part = Math.floor(i / 24);
  const t = (i % 24) / 23;
  const tail = [v(-.94,.24,-.22),v(-.38,-.18,.12),v(-.33,-.74,.03),
    v(-.07,-.36,.24),v(.46,-.71,.03)];
  const nose = v(.87,.74,0);
  const left = tail[part].clone().lerp(tail[part + 1], t);
  const right = tail[part].clone().lerp(tail[part + 1], Math.min(1, t + .07));
  for (let j = 0; j < sides; j++) {
    const f = j / sides;
    const point = f < .5 ? left.clone().lerp(nose, 2*f) : nose.clone().lerp(right, 2*f - 1);
    point.toArray(out, i * stride + j * 3);
  }
}

function poses() {
  const [mark, stack, cube, network, plane, wave, fan] =
    Array.from({ length: 7 }, () => new Float32Array(size));
  const horizontal = new Quaternion().setFromUnitVectors(facing, up);
  for (let i = 0; i < layers; i++) {
    const t = i / (layers - 1);
    if (i < 78) {
      ribbon(mark,i,hook,i / 77,.08,.235);
      ribbon(fan,i,hook,i / 77,.8,.286);
    } else {
      sphere(mark,i,v(0,-.69),(i-77.5)/18,.208);
      sphere(fan,i,v(-.09,-.66),(i-77.5)/18,.186);
    }
    ribbon(wave,i,curl,t,.52,.18 + .12 * sin(PI*t));
    const level = Math.floor(i / 32) - 1;
    const h = (i % 32) / 31 - .5;
    const w = .63 - .048 * (2*h)**6;
    contour(stack, i, v(0,level*.49+h*.16),horizontal,w,w,.23);
    contour(cube, i, v(0,(t-.5)*1.12),horizontal,.56,.56,.095);
    sphere(network,i,nodes[Math.floor(i/16)],(i%16+.5)/16,i>=80 ? .24 : .175);
    airplane(plane,i);
  }
  return [mark,stack,cube,network,plane,wave,fan];
}

// Orthographic projection with a depth-sorted canvas painter. No GPU context
// is needed, so the same motion also runs on phones without WebGL.
export function createSculpture(canvas, initial) {
  const ctx = canvas.getContext("2d");
  const section = canvas.closest("section");
  const forms = poses();
  const current = forms[initial].slice();
  const start = current.slice();
  const projected = new Float32Array(size);
  const order = Array.from({ length: layers }, (_, i) => ({ i, z: 0 }));
  const motion = { progress: 1, x: 0, y: 0, hover: 0, pitch: 0, yaw: 0, roll: 0 };
  const q = new Quaternion(), point = new Vector3();
  let elapsed = 0, selected = initial, playing = false, tween;
  const shadow = canvas.parentElement;
  const orientations = [[0,0,0],[.405,.72,0],[.39,.66,0],[0,0,0],[0,0,-.05]];
  [motion.pitch,motion.yaw,motion.roll] = orientations[initial];

  function resize() {
    const dpr = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(canvas.clientWidth*dpr);
    canvas.height = Math.round(canvas.clientHeight*dpr);
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();

  function select(index) {
    if (index === selected) return;
    selected = index;
    start.set(current);
    tween?.kill();
    motion.progress = 0;
    const [pitch,yaw,roll] = orientations[index];
    tween = gsap.timeline()
      .to(motion, { progress: 1, duration: 1.06, ease: "power2.inOut" })
      .to(motion, { pitch,yaw,roll, duration: 1.14, ease: "back.out(1.22)" },0);
  }

  function pointer(event) {
    if (event.pointerType !== "mouse") return;
    const b = section.getBoundingClientRect();
    const over = event.target.closest('button[aria-expanded="false"]');
    gsap.to(motion, { x: (event.clientX-b.left)/b.width-.5, y: (event.clientY-b.top)/b.height-.5,
      hover: over ? 1 : 0, duration: .52, ease: "power3.out", overwrite: "auto" });
  }
  function reset() {
    gsap.to(motion, { x: 0, y: 0, hover: 0, duration: .65, overwrite: "auto" });
  }

  function draw(_, delta) {
    elapsed += Math.min(delta, 55) / 1000;
    const { progress:p, hover, x, y, pitch, yaw, roll } = motion;
    const float = sin(elapsed * 1.92);
    const bend = sin(PI*p)**2;
    const a = p < .5 ? start : forms[5];
    const b = p < .5 ? forms[5] : forms[selected];
    const f = p < .5 ? p*2 : p*2-1;
    const fan = selected === 0 ? hover*f*(p>.5) : 0;
    const turn = selected === 2 ? .88*sin(elapsed*.82)*p : 0;
    q.setFromEuler(new Euler(pitch + y*.32 + float*.045, yaw + x*.49 + turn + .095*sin(elapsed),
      roll + .045*cos(elapsed*1.65) - .085*hover + bend*.22, "ZXY"));
    for (const plate of order) {
      const i = plate.i, offset = i*stride;
      const lift = selected === 1 ? (Math.floor(i/32)-1)*(.024*float + .045*hover)*p : 0;
      const ripple = .028*sin(elapsed*2.1+i*.09)*hover;
      let depth = 0;
      for (let k = offset; k < offset+stride; k+=3) {
        for (let j=k;j<k+3;j++) {
          current[j] = a[j] + (b[j]-a[j])*f + (forms[6][j]-b[j])*fan;
        }
        point.fromArray(current,k).applyQuaternion(q);
        projected[k] = point.x;
        projected[k+1] = -point.y - lift - ripple;
        depth += point.z;
      }
      plate.z = depth / sides;
    }
    order.sort((a,b) => a.z-b.z);
    const unit = Math.min(canvas.width,canvas.height)*.477;
    ctx.setTransform(1,0,0,1,0,0);
    ctx.clearRect(0,0,canvas.width,canvas.height);
    if (!unit) return;
    ctx.translate(canvas.width*.5,canvas.height*(.473+float*.013));
    ctx.scale(unit,unit);
    shadow.style.setProperty("--lift", String(.91+float*.075));
    // A flexible core stays visible between ribs that turn edge-on.
    if (selected === 0 && p > .86) {
      ctx.lineCap = "round";
      ctx.lineWidth = .32;
      ctx.strokeStyle = "#b84200";
      ctx.globalAlpha = (p-.86)/.14 * (1-.85*hover);
      ctx.beginPath();
      for (let i=3;i<75;i++) {
        const a = i*stride, b = a+stride/2;
        ctx.lineTo((projected[a]+projected[b])/2,(projected[a+1]+projected[b+1])/2);
      }
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    if (selected === 3 && p > .53) {
      ctx.globalAlpha = (p-.53)/.47;
      ctx.lineWidth = .022;
      ctx.strokeStyle = "#f27a00";
      for (const [a,b] of edges) {
        point.copy(nodes[a]).applyQuaternion(q);
        ctx.beginPath();
        ctx.moveTo(point.x,-point.y);
        point.copy(nodes[b]).applyQuaternion(q);
        ctx.lineTo(point.x,-point.y);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    if (bend>.01) {
      ctx.lineWidth = .005;
      ctx.strokeStyle = "#ff8900";
      for(let i=0;i<3;i++) {
        ctx.globalAlpha = bend*(.72-.21*i);
        ctx.beginPath();
        ctx.moveTo(.52,-.64);
        ctx.bezierCurveTo(1.48,-.55+i*.12,-1.51,.51+i*.14,-.55,.71);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    ctx.lineJoin = "round";
    for (const {i,z} of order) {
      const base = i*stride;
      let top = Infinity, bottom = -Infinity;
      ctx.beginPath();
      for (let k=base;k<base+stride;k+=3) {
        const y = projected[k+1];
        top = Math.min(top,y);
        bottom = Math.max(bottom,y);
        ctx.lineTo(projected[k],y);
      }
      ctx.closePath();
      const light = ctx.createLinearGradient(-.1,top,.1,bottom+.001);
      light.addColorStop(0,"#ffb513");
      light.addColorStop(.38,"#ff8100");
      light.addColorStop(.78,"#cc4200");
      light.addColorStop(1,"#832300");
      ctx.fillStyle = light;
      ctx.fill();
      ctx.fillStyle = "rgba(81,17,0," + Math.max(0,.16-.29*z) + ")";
      ctx.fill();
      const edge = ctx.createLinearGradient(0,top,0,bottom+.001);
      edge.addColorStop(0,"#ffe087");
      edge.addColorStop(.45,"#ff9811");
      edge.addColorStop(1,"#a73100");
      ctx.lineWidth = Math.max(1/unit,.006);
      ctx.strokeStyle = edge;
      ctx.stroke();
    }
  }

  function play(enabled) {
    if (enabled === playing) return;
    playing = enabled;
    if (enabled) gsap.ticker.add(draw);
    else gsap.ticker.remove(draw);
  }
  section.addEventListener("pointermove",pointer);
  section.addEventListener("pointerleave",reset);
  return {
    select, play,
    destroy() {
      play(false);
      tween?.kill();
      gsap.killTweensOf(motion);
      observer.disconnect();
      section.removeEventListener("pointermove",pointer);
      section.removeEventListener("pointerleave",reset);
    },
  };
}
