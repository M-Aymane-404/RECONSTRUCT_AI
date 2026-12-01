import React,{useEffect,useRef,useState}from'react';
import * as THREE from 'three';
import {OrbitControls}from'three/addons/controls/OrbitControls.js';
import {RoomEnvironment}from'three/addons/environments/RoomEnvironment.js';
import{ArrowsOut,ArrowCounterClockwise,Plus,Minus,Play,Pause,Cube,Eye,EyeSlash}from'@phosphor-icons/react';
import{fmt}from'../engine';
export function Viewer({axes,thickness=3,variant='original',optimized=false,mini=false,showHousing=true,animationKey=0}){
 const host=useRef(),api=useRef(),[error,setError]=useState(false),[playing,setPlaying]=useState(false),[housing,setHousing]=useState(showHousing);
 useEffect(()=>setHousing(showHousing),[showHousing]);
 useEffect(()=>{
  if(!host.current)return;let disposed=false,raf,renderer,controls,observer;const mount=host.current;
  try{
   const scene=new THREE.Scene();scene.background=new THREE.Color('#0c141d');
   const camera=new THREE.PerspectiveCamera(37,1,.1,100);camera.position.set(-7.2,7.3,11.2);
   renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;mount.appendChild(renderer.domElement);const pmrem=new THREE.PMREMGenerator(renderer);const environment=new RoomEnvironment();const env=pmrem.fromScene(environment,.04);scene.environment=env.texture;environment.dispose();pmrem.dispose();
   controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.minDistance=7;controls.maxDistance=26;controls.maxPolarAngle=Math.PI*.48;controls.target.set(0,.65,0);controls.enablePan=false;
   scene.add(new THREE.HemisphereLight('#dcecff','#203247',.65));const light=new THREE.DirectionalLight('#ffffff',2.8);light.position.set(1,8,4);scene.add(light);const edgeLight=new THREE.DirectionalLight('#70a6cc',1.6);edgeLight.position.set(-6,4,-3);scene.add(edgeLight);
   const grid=new THREE.GridHelper(32,32,'#213542','#14232e');grid.position.y=-.25;scene.add(grid);
   const w=7,h=4.15,t=.53,group=new THREE.Group();group.position.y=.22;scene.add(group);
   const shape=new THREE.Shape();const r=.12;shape.moveTo(-w/2+r,-h/2);shape.lineTo(w/2-r,-h/2);shape.quadraticCurveTo(w/2,-h/2,w/2,-h/2+r);shape.lineTo(w/2,h/2-r);shape.quadraticCurveTo(w/2,h/2,w/2-r,h/2);shape.lineTo(-w/2+r,h/2);shape.quadraticCurveTo(-w/2,h/2,-w/2,h/2-r);shape.lineTo(-w/2,-h/2+r);shape.quadraticCurveTo(-w/2,-h/2,-w/2+r,-h/2);
   for(const x of [-2.5,2.5]){const hole=new THREE.Path();hole.absarc(x,0,.28,0,Math.PI*2,true);shape.holes.push(hole)}
   if(variant==='light'){const hole=new THREE.Path();hole.moveTo(-1.6,-1);hole.lineTo(-1.6,1);hole.lineTo(1.6,1);hole.lineTo(1.6,-1);hole.closePath();shape.holes.push(hole)}
   const geometry=new THREE.ExtrudeGeometry(shape,{depth:t,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:.045,bevelThickness:.035,curveSegments:36});geometry.rotateX(-Math.PI/2);
   const material=new THREE.MeshStandardMaterial({color:optimized?'#48bba7':'#b1c0ce',metalness:.85,roughness:.32});const plate=new THREE.Mesh(geometry,material);group.add(plate);
   const outline=new THREE.LineSegments(new THREE.EdgesGeometry(geometry,28),new THREE.LineBasicMaterial({color:optimized?'#8de3d2':'#d3e0ed',transparent:true,opacity:.5}));group.add(outline);
   if(variant==='ribbed')for(const x of [-1.2,1.2]){const rib=new THREE.Mesh(new THREE.BoxGeometry(.15,.55,3.4),material);rib.position.set(x,.77,0);group.add(rib)}
   const shell=new THREE.Group();scene.add(shell);const shellMat=new THREE.MeshPhysicalMaterial({color:'#9cbad0',metalness:.1,roughness:.2,transparent:true,opacity:.16,depthWrite:false,side:THREE.DoubleSide});
   const box=(ww,hh,dd,x,y,z)=>{const g=new THREE.BoxGeometry(ww,hh,dd);const m=new THREE.Mesh(g,shellMat);m.position.set(x,y,z);shell.add(m);const l=new THREE.LineSegments(new THREE.EdgesGeometry(g),new THREE.LineBasicMaterial({color:'#93b4ce',transparent:true,opacity:.45}));l.position.copy(m.position);shell.add(l)};
   box(8,.2,5.1,0,-.04,0);box(.18,1.6,5.1,-3.91,.66,0);box(.18,1.6,5.1,3.91,.66,0);box(8,1.6,.18,0,.66,-2.46);box(8,.38,.18,0,.05,2.46);shell.visible=housing&&!mini;
   const geoLine=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-3.9,2.7,-2.5),new THREE.Vector3(3.9,2.7,-2.5)]);scene.add(new THREE.Line(geoLine,new THREE.LineBasicMaterial({color:'#2fe7bf'})));
   const tickGeo=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-3.9,2.4,-2.5),new THREE.Vector3(-3.9,3,-2.5),new THREE.Vector3(3.9,3,-2.5),new THREE.Vector3(3.9,2.4,-2.5)]);scene.add(new THREE.LineSegments(tickGeo,new THREE.LineBasicMaterial({color:'#2fe7bf'})));
   const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;let moving=animationKey>0&&!reduced,started=performance.now();
   const scale=a=>group.scale.set(Math.max(.1,(a[0].nominal||29.7)/29.7),Math.max(.1,(Number.isFinite(thickness)&&thickness>0?thickness:3)/3),Math.max(.1,(a[1].nominal||19.7)/19.7));scale(axes);
   api.current={scale,zoom:n=>{camera.position.multiplyScalar(n);controls.update()},reset:()=>{camera.position.set(-7.2,7.3,11.2);controls.target.set(0,.65,0);controls.update()},animate:()=>{if(reduced){group.position.y=.22;return}moving=true;started=performance.now();setPlaying(true)},pause:()=>{moving=false;setPlaying(false)}};
   const resize=()=>{const width=mount.clientWidth,height=mount.clientHeight;if(!width||!height)return;camera.aspect=width/height;camera.updateProjectionMatrix();renderer.setSize(width,height)};observer=new ResizeObserver(resize);observer.observe(mount);resize();
   const render=()=>{if(disposed)return;if(moving){const progress=Math.min((performance.now()-started)/1900,1);group.position.y=.22+(1-progress)*3.2;if(progress===1){moving=false;setPlaying(false)}}controls.update();renderer.render(scene,camera);raf=requestAnimationFrame(render)};render();
   return()=>{disposed=true;cancelAnimationFrame(raf);observer.disconnect();controls.dispose();env.dispose();scene.traverse(o=>{o.geometry?.dispose();if(o.material){const ms=Array.isArray(o.material)?o.material:[o.material];ms.forEach(m=>m.dispose())}});renderer.dispose();renderer.domElement.remove();api.current=null};
  }catch(e){console.error('3D viewer:',e);setError(true);return()=>{disposed=true;cancelAnimationFrame(raf);observer?.disconnect();controls?.dispose();renderer?.dispose();mount.replaceChildren()}}
 },[variant,optimized,housing,animationKey,mini,thickness]);
 useEffect(()=>{if(api.current?.scale)api.current.scale(axes)},[axes,thickness]);
 return <div className={'viewer '+(mini?'mini':'')}><div className="canvas-host" ref={host} aria-label="Modèle 3D interactif" role="img"/>{error&&<div className="viewer-fallback">La 3D nécessite WebGL. Les paramètres et calculs restent disponibles.</div>}{!mini&&<><div className="viewer-toolbar"><span className="viewport-label"><Cube size={16}/>PERSPECTIVE <span className="muted">/ mm</span></span><div><button aria-label="Zoom avant" title="Zoom avant" onClick={()=>api.current?.zoom(.85)}><Plus/></button><button aria-label="Zoom arrière" title="Zoom arrière" onClick={()=>api.current?.zoom(1.15)}><Minus/></button><button aria-label="Réinitialiser la vue" title="Réinitialiser la vue" onClick={()=>api.current?.reset()}><ArrowCounterClockwise/></button><button aria-label={housing?'Masquer le logement':'Afficher le logement'} title="Logement" onClick={()=>setHousing(!housing)}>{housing?<Eye/>:<EyeSlash/>}</button></div></div><div className="dimension-label"><span>Logement · axe X</span><strong>{fmt((axes[0].housingMin+axes[0].housingMax)/2)} mm</strong></div><div className="part-label"><span>Pièce · {variant==='original'?'originale':variant==='light'?'allégée':'nervurée'}</span><strong>{fmt(axes[0].nominal)} mm</strong></div><div className="scene-footer"><span>Glisser pour tourner · géométrie illustrative</span><button className="subtle" onClick={()=>playing?api.current?.pause():api.current?.animate()}>{playing?<Pause size={16}/>:<Play size={16}/>} {playing?'Pause':'Animer l’assemblage'}</button></div></>}</div>
}
