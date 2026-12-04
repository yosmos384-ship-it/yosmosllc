import{Color,Matrix4,Mesh,PerspectiveCamera,Plane,ShaderMaterial,UniformsUtils,Vector3,Vector4,WebGLRenderTarget,HalfFloatType}from"three";class Reflector extends Mesh{constructor(geometry,options={}){super(geometry),this.isReflector=!0,this.type="Reflector",this.camera=new PerspectiveCamera;const scope=this,color=options.color!==void 0?new Color(options.color):new Color(8355711),textureWidth=options.textureWidth||512,textureHeight=options.textureHeight||512,clipBias=options.clipBias||0,shader=options.shader||Reflector.ReflectorShader,multisample=options.multisample!==void 0?options.multisample:4,reflectorPlane=new Plane,normal=new Vector3,reflectorWorldPosition=new Vector3,cameraWorldPosition=new Vector3,rotationMatrix=new Matrix4,lookAtPosition=new Vector3(0,0,-1),clipPlane=new Vector4,view=new Vector3,target=new Vector3,q=new Vector4,textureMatrix=new Matrix4,virtualCamera=this.camera,renderTarget=new WebGLRenderTarget(textureWidth,textureHeight,{samples:multisample,type:HalfFloatType}),material=new ShaderMaterial({name:shader.name!==void 0?shader.name:"unspecified",uniforms:UniformsUtils.clone(shader.uniforms),fragmentShader:shader.fragmentShader,vertexShader:shader.vertexShader});material.uniforms.tDiffuse.value=renderTarget.texture,material.uniforms.color.value=color,material.uniforms.textureMatrix.value=textureMatrix,this.material=material,this.onBeforeRender=function(renderer,scene,camera){if(reflectorWorldPosition.setFromMatrixPosition(scope.matrixWorld),cameraWorldPosition.setFromMatrixPosition(camera.matrixWorld),rotationMatrix.extractRotation(scope.matrixWorld),normal.set(0,0,1),normal.applyMatrix4(rotationMatrix),view.subVectors(reflectorWorldPosition,cameraWorldPosition),view.dot(normal)>0)return;view.reflect(normal).negate(),view.add(reflectorWorldPosition),rotationMatrix.extractRotation(camera.matrixWorld),lookAtPosition.set(0,0,-1),lookAtPosition.applyMatrix4(rotationMatrix),lookAtPosition.add(cameraWorldPosition),target.subVectors(reflectorWorldPosition,lookAtPosition),target.reflect(normal).negate(),target.add(reflectorWorldPosition),virtualCamera.position.copy(view),virtualCamera.up.set(0,1,0),virtualCamera.up.applyMatrix4(rotationMatrix),virtualCamera.up.reflect(normal),virtualCamera.lookAt(target),virtualCamera.far=camera.far,virtualCamera.updateMatrixWorld(),virtualCamera.projectionMatrix.copy(camera.projectionMatrix),textureMatrix.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),textureMatrix.multiply(virtualCamera.projectionMatrix),textureMatrix.multiply(virtualCamera.matrixWorldInverse),textureMatrix.multiply(scope.matrixWorld),reflectorPlane.setFromNormalAndCoplanarPoint(normal,reflectorWorldPosition),reflectorPlane.applyMatrix4(virtualCamera.matrixWorldInverse),clipPlane.set(reflectorPlane.normal.x,reflectorPlane.normal.y,reflectorPlane.normal.z,reflectorPlane.constant);const projectionMatrix=virtualCamera.projectionMatrix;q.x=(Math.sign(clipPlane.x)+projectionMatrix.elements[8])/projectionMatrix.elements[0],q.y=(Math.sign(clipPlane.y)+projectionMatrix.elements[9])/projectionMatrix.elements[5],q.z=-1,q.w=(1+projectionMatrix.elements[10])/projectionMatrix.elements[14],clipPlane.multiplyScalar(2/clipPlane.dot(q)),projectionMatrix.elements[2]=clipPlane.x,projectionMatrix.elements[6]=clipPlane.y,projectionMatrix.elements[10]=clipPlane.z+1-clipBias,projectionMatrix.elements[14]=clipPlane.w,scope.visible=!1;const currentRenderTarget=renderer.getRenderTarget(),currentXrEnabled=renderer.xr.enabled,currentShadowAutoUpdate=renderer.shadowMap.autoUpdate;renderer.xr.enabled=!1,renderer.shadowMap.autoUpdate=!1,renderer.setRenderTarget(renderTarget),renderer.state.buffers.depth.setMask(!0),renderer.autoClear===!1&&renderer.clear(),renderer.render(scene,virtualCamera),renderer.xr.enabled=currentXrEnabled,renderer.shadowMap.autoUpdate=currentShadowAutoUpdate,renderer.setRenderTarget(currentRenderTarget);const viewport=camera.viewport;viewport!==void 0&&renderer.state.viewport(viewport),scope.visible=!0},this.getRenderTarget=function(){return renderTarget},this.dispose=function(){renderTarget.dispose(),scope.material.dispose()}}}Reflector.ReflectorShader={name:"ReflectorShader",uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null}},vertexShader:`
		uniform mat4 textureMatrix;
		varying vec4 vUv;

		#include <common>
		#include <logdepthbuf_pars_vertex>

		void main() {

			vUv = textureMatrix * vec4( position, 1.0 );

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

			#include <logdepthbuf_vertex>

		}`,fragmentShader:`
		uniform vec3 color;
		uniform sampler2D tDiffuse;
		varying vec4 vUv;

		#include <logdepthbuf_pars_fragment>

		float blendOverlay( float base, float blend ) {

			return( base < 0.5 ? ( 2.0 * base * blend ) : ( 1.0 - 2.0 * ( 1.0 - base ) * ( 1.0 - blend ) ) );

		}

		vec3 blendOverlay( vec3 base, vec3 blend ) {

			return vec3( blendOverlay( base.r, blend.r ), blendOverlay( base.g, blend.g ), blendOverlay( base.b, blend.b ) );

		}

		void main() {

			#include <logdepthbuf_fragment>

			vec4 base = texture2DProj( tDiffuse, vUv );
			gl_FragColor = vec4( blendOverlay( base.rgb, color ), 1.0 );

			#include <tonemapping_fragment>
			#include <colorspace_fragment>

		}`};export{Reflector};
