import{WebGLRenderTarget,WebGLRenderer,Box2,Vector2,Vector4,ShaderMaterial,REVISION,CustomBlending,ZeroFactor,OneFactor}from"three";import{FullScreenQuad}from"three/examples/jsm/postprocessing/Pass.js";const REVISION_GEQ_165=parseInt(REVISION)>=165;const REVISION_GEQ_166=parseInt(REVISION)>=166;const _box=new Box2;const _currentScissor=new Vector4;const _pos=new Vector2;const TextureReadUtility=new class{constructor(){this._renderer=new WebGLRenderer;this._target=new WebGLRenderTarget(1,1);this._texTarget=new WebGLRenderTarget;this._quad=new FullScreenQuad(new ShaderMaterial({blending:CustomBlending,blendDst:ZeroFactor,blendSrc:OneFactor,uniforms:{map:{value:null},pixel:{value:new Vector2}},vertexShader:`
				void main() {

					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}
			`,fragmentShader:`
				uniform sampler2D map;
				uniform ivec2 pixel;

				void main() {

					gl_FragColor = texelFetch( map, pixel, 0 );

				}
			`}))}increaseSizeTo(width){this._target.setSize(Math.max(this._target.width,width),1)}readDataAsync(buffer){const{_renderer,_target}=this;if(REVISION_GEQ_165){return _renderer.readRenderTargetPixelsAsync(_target,0,0,buffer.length/4,1,buffer)}else{return Promise.resolve().then(()=>this.readData(buffer))}}readData(buffer){const{_renderer,_target}=this;_renderer.readRenderTargetPixels(_target,0,0,buffer.length/4,1,buffer)}renderPixelToTarget(texture,pixel,dstPixel){const{_quad,_renderer,_target,_texTarget}=this;if(REVISION_GEQ_166){_box.min.copy(pixel);_box.max.copy(pixel);_box.max.x+=1;_box.max.y+=1;_renderer.initRenderTarget(_target);_renderer.copyTextureToTexture(texture,_target.texture,_box,dstPixel,0)}else{const currentAutoClear=_renderer.autoClear;const currentTarget=_renderer.getRenderTarget();const currentScissorTest=_renderer.getScissorTest();_renderer.getScissor(_currentScissor);_texTarget.setSize(texture.image.width,texture.image.height);_renderer.setRenderTarget(_texTarget);_pos.set(0,0);if(REVISION_GEQ_165){_renderer.copyTextureToTexture(texture,_texTarget.texture,null,_pos)}else{_renderer.copyTextureToTexture(_pos,texture,_texTarget.texture)}_quad.material.uniforms.map.value=_texTarget.texture;_quad.material.uniforms.pixel.value.copy(pixel);_renderer.setRenderTarget(_target);_renderer.setScissorTest(true);_renderer.setScissor(dstPixel.x,dstPixel.y,1,1);_renderer.autoClear=false;_quad.render(_renderer);_renderer.setScissorTest(currentScissorTest);_renderer.setScissor(_currentScissor);_renderer.setRenderTarget(currentTarget);_renderer.autoClear=currentAutoClear;_texTarget.dispose()}}};export{TextureReadUtility};
