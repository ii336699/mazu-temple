#!/usr/bin/env python3
"""做出 public/lib/three128a.js：three.js r128 原版，只多一件事——新材質在背景準備，沒好之前那樣東西先不畫，畫面不用停下來等。
（12/25 主委「就全部一起阿」：閃退紀錄裡電腦進望月丘陵卡 43 秒，都是在等這個。新版的 three.js 本來就會這樣做，r128 還沒有）
用法：npm i three@0.128.0 terser@5；python3 tools/three/patch.py <node_modules>
renderer.skip35(camera,scene,material,object) 回傳 true 才會先不畫；沒設定就跟原版一模一樣。"""
import sys, subprocess, os
N = sys.argv[1]; s = open(N + '/three/build/three.js').read()
def sub(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a); s = s.replace(a, b)
# 1 程式自己知道好了沒（問一次一格，問了不會等）
sub("""		let cachedUniforms;

		this.getUniforms = function () {""", """		let cachedUniforms;
		const parallel = gl.getExtension('KHR_parallel_shader_compile');
		let ready = parallel === null, asked = - 1;
		const born35 = performance.now(); // 顯示卡一直不說好了（驅動程式有問題）：20 秒後就照原來的方式等

		this.ready35 = function (frame) {
			if (ready === false && asked !== frame) {
				if (ask35.frame !== frame) { ask35.frame = frame; ask35.ms = 0; }
				if (ask35.ms > 3) return false;
				const t = performance.now();
				asked = frame;
				ready = gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR) !== false || t - born35 > 20000;
				ask35.ms += performance.now() - t;
			}

			return ready;
		};

		this.getUniforms = function () {""")
sub("	function WebGLProgram(renderer, cacheKey, parameters, bindingStates) {", "	const ask35 = { frame: - 1, ms: 0 }; // 一格最多花 3 毫秒去問好了沒\n\n	function WebGLProgram(renderer, cacheKey, parameters, bindingStates) {")
# 檢查有沒有寫錯也會讓畫面等，所以改成第一次真的要用的時候才檢查（正式站本來就不檢查）
sub("		if (renderer.debug.checkShaderErrors) {\n			const programLog", "		const check35 = () => {\n			if (renderer.debug.checkShaderErrors !== true) return;\n			const programLog")
sub("""						prefix: prefixFragment
					}
				};
			}
		} // Clean up""", """						prefix: prefixFragment
					}
				};
			}
			gl.deleteShader(glVertexShader);
			gl.deleteShader(glFragmentShader);
		}; // Clean up""")
sub("""		gl.deleteShader(glVertexShader);
		gl.deleteShader(glFragmentShader); // set up""", """		if (renderer.debug.checkShaderErrors !== true) {
			gl.deleteShader(glVertexShader);
			gl.deleteShader(glFragmentShader);
		} // set up""")
sub("			if (cachedUniforms === undefined) {\n				cachedUniforms", "			if (cachedUniforms === undefined) {\n				check35();\n				cachedUniforms")
# 2 拿到程式時先不要問它有哪些欄位（一問就得等它做好）
sub("""			const progUniforms = program.getUniforms();
			const uniformsList = WebGLUniforms.seqWithValue(progUniforms.seq, uniforms);
""", "")
sub("			materialProperties.uniformsList = uniformsList;", "			materialProperties.uniformsList = null;")
sub("		function setProgram(camera, scene, material, object) {", """		function getUniformsList(materialProperties) {
			if (materialProperties.uniformsList === null) {
				materialProperties.uniformsList = WebGLUniforms.seqWithValue(materialProperties.currentProgram.getUniforms().seq, materialProperties.uniforms);
			}

			return materialProperties.uniformsList;
		}

		function setProgram(camera, scene, material, object) {""")
assert s.count("WebGLUniforms.upload(_gl, materialProperties.uniformsList, m_uniforms, textures);") == 2
s = s.replace("WebGLUniforms.upload(_gl, materialProperties.uniformsList, m_uniforms, textures);", "WebGLUniforms.upload(_gl, getUniformsList(materialProperties), m_uniforms, textures);")
# 3 還沒好就先不畫
i = s.index("		function setProgram(camera, scene, material, object) {"); j = s.index("			let refreshProgram = false;", i)
s = s[:j] + """			if (_this.skip35 !== undefined && program.ready35(_this.info.render.frame) === false && _this.skip35(camera, scene, material, object) === true) return null;
""" + s[j:]
for a in ("			const program = setProgram(camera, scene, material, object);\n", "				const program = setProgram(camera, scene, material, object);\n"):
    k = s.index("\n" + a) + 1; t = a[:len(a) - len(a.lstrip())]; s = s[:k] + a + t + "if (program === null) return;\n" + s[k + len(a):]
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'public', 'lib', 'three128a.js'); tmp = '/tmp/three128a.src.js'; open(tmp, 'w').write(s)
subprocess.run([N + '/.bin/terser', tmp, '-c', '-m', '--comments', '/license/i', '-o', out], check=True)
t = open(out).read(); open(out, 'w').write('/* three.js r128（MIT）＋背景準備材質，由 tools/three/patch.py 產生，不要手改 */\n' + t); print(out, os.path.getsize(out) // 1024, 'KB')
