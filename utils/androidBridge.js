// utils/androidBridge.js
class AndroidBridge {
	constructor() {
		this.isAndroid = this.checkIsAndroid();
		this.avatarCallback = null;
		this.registerAndroidCallback();
	}

	checkIsAndroid() {
		// 方法1: 检查 userAgent
		if (typeof navigator !== 'undefined' && navigator.userAgent) {
			const ua = navigator.userAgent.toLowerCase();
			if (ua.includes('android')) {
				return true;
			}
		}
		
		// 方法2: 检查 WebViewJavascriptBridge 是否存在（Android WebView 特有）
		if (typeof window !== 'undefined' && window.WebViewJavascriptBridge) {
			return true;
		}
		
		// 方法3: 检查 uni-app 平台信息（如果可用）
		if (typeof uni !== 'undefined' && uni.getSystemInfoSync) {
			try {
				const systemInfo = uni.getSystemInfoSync();
				if (systemInfo.platform && systemInfo.platform.toLowerCase() === 'android') {
					return true;
				}
			} catch (e) {
				console.warn('[AndroidBridge] 获取系统信息失败:', e);
			}
		}
		
		return false;
	}

	// 获取WebViewJavascriptBridge
	getBridge() {
		if (typeof window !== 'undefined' && window.WebViewJavascriptBridge) {
			return window.WebViewJavascriptBridge;
		}
		return null;
	}

	// 检查是否使用原生 AndroidBridge（兼容原生交互）
	hasNativeBridge() {
		return typeof window !== 'undefined' && window.AndroidBridge;
	}

	// 安全调用原生 AndroidBridge 方法
	callAndroidMethod(methodName, ...args) {
		if (!this.isAndroid) {
			console.warn('[AndroidBridge] 当前不在Android环境');
			return this.getDefaultValue(methodName);
		}
		
		const nativeBridge = (typeof window !== 'undefined' && window) ? window.AndroidBridge : null;
		if (!nativeBridge) {
			console.error('[AndroidBridge] AndroidBridge未初始化');
			return this.getDefaultValue(methodName);
		}

		try {
			if (typeof nativeBridge[methodName] === 'function') {
				const result = nativeBridge[methodName](...args);
				// 确保返回的是字符串类型
				return typeof result === 'string' ? result : (result || this.getDefaultValue(methodName));
			} else {
				console.error(`[AndroidBridge] AndroidBridge.${methodName} 方法不存在`);
				return this.getDefaultValue(methodName);
			}
		} catch (error) {
			console.error(`[AndroidBridge] 调用Android方法 ${methodName} 失败:`, error);
			return this.getDefaultValue(methodName);
		}
	}

	// 解析 body 参数（从 callJs 回调中提取）
	parseBodyParams(body) {
		if (!body) return {};
		
		if (typeof body === 'string') {
			const trimmed = body.trim();
			// 检查是否是 JSON 格式
			if ((trimmed.startsWith('{') && trimmed.endsWith('}')) || 
			    (trimmed.startsWith('[') && trimmed.endsWith(']'))) {
				try {
					const parsed = JSON.parse(body);
					return (typeof parsed === 'object' && parsed !== null) ? parsed : { msg: body };
				} catch (e) {
					console.warn('[AndroidBridge] body JSON 解析失败:', e);
					return { msg: body };
				}
			}
			return { msg: body };
		}
		
		if (typeof body === 'object' && body !== null) {
			return body;
		}
		
		return {};
	}

	// 注册Android回调方法
	registerAndroidCallback() {
		const bridge = this.getBridge();
		if (!bridge) {
			console.warn('[AndroidBridge] WebViewJavascriptBridge不存在，无法注册回调');
			return;
		}

		bridge.registerHandler('callJs', (requestData, responseCallback) => {
			try {
				const data = typeof requestData === 'string' ? JSON.parse(requestData) : requestData;
				const { functionName, body } = data || {};
				
				console.log('[AndroidBridge] 收到 callJs 回调:', JSON.stringify({
					callNative: 'callJs',
					functionName,
					body
				}));
				
				if (!functionName) {
					console.warn('[AndroidBridge] callJs 回调缺少 functionName');
					responseCallback?.({ success: false, msg: '缺少 functionName' });
					return;
				}
				
				const params = this.parseBodyParams(body);
				this.handleJsCallback(functionName, params, responseCallback);
			} catch (error) {
				console.error('[AndroidBridge] 解析 callJs 回调数据失败:', error);
				responseCallback?.({ success: false, msg: '解析数据失败' });
			}
		});
	}

	// 处理 JS 回调的统一方法
	handleJsCallback(functionName, params, responseCallback) {
		const handlers = {
			onAvatarSelected: () => this.handleAvatarSelected(params, responseCallback),
			onAvatarSelectFailed: () => this.handleAvatarSelectFailed(params, responseCallback)
		};
		
		const handler = handlers[functionName];
		if (handler) {
			handler();
		} else {
			console.warn(`[AndroidBridge] 未知的 functionName: ${functionName}`);
			responseCallback?.({ success: false, msg: `未知的 functionName: ${functionName}` });
		}
	}

	// 处理头像选择成功回调
	handleAvatarSelected(params, responseCallback) {
		try {
			// 检查是否包含错误信息
			if (params.error || (params.msg && !params.data && !params.url && !params.base64)) {
				const errorMsg = params.error || params.msg || '图片处理失败';
				console.warn('[AndroidBridge] 收到错误信息，走失败流程:', errorMsg);
				this.handleAvatarSelectFailed({ error: params.error, msg: params.msg }, responseCallback);
				return;
			}
			
			const avatarData = params.data || params;
			
			// 验证数据格式
			if (typeof avatarData !== 'object' || avatarData === null) {
				this._handleAvatarError(
					typeof avatarData === 'string' ? avatarData : '头像数据格式错误',
					responseCallback
				);
				return;
			}
			
			if (avatarData.error) {
				console.warn('[AndroidBridge] avatarData 中包含错误信息:', avatarData.error);
				this.handleAvatarSelectFailed({ error: avatarData.error }, responseCallback);
				return;
			}
			
			const { url, base64, fileName } = avatarData;
			this._invokeAvatarCallback({ success: !!url || !!base64, data: { url, base64, fileName }, msg: '' });
			responseCallback?.({ success: true, msg: '头像选择回调已处理' });
		} catch (error) {
			console.error('[AndroidBridge] 处理头像选择回调失败:', error);
			this._handleAvatarError('解析头像数据失败', responseCallback);
		}
	}

	// 处理头像错误的统一方法
	_handleAvatarError(msg, responseCallback) {
		this._invokeAvatarCallback({ success: false, data: null, msg });
		responseCallback?.({ success: false, msg });
	}

	// 调用头像回调的统一方法
	_invokeAvatarCallback(result) {
		if (this.avatarCallback) {
			this.avatarCallback(result);
			this.avatarCallback = null;
		}
	}

	// 处理头像选择失败回调
	handleAvatarSelectFailed(params, responseCallback) {
		try {
			const errorMsg = this._extractErrorMessage(params);
			this._invokeAvatarCallback({ success: false, data: null, msg: errorMsg });
			responseCallback?.({ success: true, msg: '失败回调已处理' });
		} catch (error) {
			console.error('[AndroidBridge] 处理失败回调时发生异常:', error);
			this._invokeAvatarCallback({ success: false, data: null, msg: '处理失败回调时发生异常' });
			responseCallback?.({ success: false, msg: '处理失败回调时发生异常' });
		}
	}

	// 提取错误信息
	_extractErrorMessage(params) {
		if (!params) return '选择并裁剪头像失败';
		
		if (params.error) {
			return typeof params.error === 'string' ? params.error : JSON.stringify(params.error);
		}
		
		if (params.msg) {
			return typeof params.msg === 'string' ? params.msg : JSON.stringify(params.msg);
		}
		
		if (params.data) {
			if (typeof params.data === 'string') return params.data;
			if (params.data.error) return params.data.error;
			if (params.data.msg) return params.data.msg;
			return JSON.stringify(params.data);
		}
		
		return '选择并裁剪头像失败';
	}

	// 使用JsBridge调用Android方法
	// @param {string} functionName - Android方法名
	// @param {object} params - 可选参数对象，传递给Android方法
	// @param {function} callback - 可选回调函数
	callNativeMethod(functionName, params, callback) {
		// 如果第二个参数是函数，说明没有传params，第二个参数就是callback
		if (typeof params === 'function') {
			callback = params;
			params = undefined;
		}
		
		if (!this.isAndroid) {
			return this._returnDefaultValue(functionName, callback, '当前不在Android环境');
		}
		
		const bridge = this.getBridge();
		if (!bridge) {
			return this._returnDefaultValue(functionName, callback, 'WebViewJavascriptBridge不存在');
		}
		
		return this._callBridgeHandler(bridge, functionName, params, callback);
	}

	// 返回默认值的统一方法
	_returnDefaultValue(functionName, callback, reason) {
		console.warn(`[AndroidBridge] ${reason}，无法调用: ${functionName}`);
		const defaultValue = this.getDefaultValue(functionName);
		callback?.(defaultValue);
		return Promise.resolve(defaultValue);
	}

	// 调用 bridge.callHandler 的统一方法
	_callBridgeHandler(bridge, functionName, params, callback) {
		const requestData = { functionName };
		// 如果有参数，将参数转换为 JSON 字符串放在 body 字段中
		if (params !== undefined && params !== null) {
			requestData.body = typeof params === 'string' ? params : JSON.stringify(params);
		}
		
		return new Promise((resolve, reject) => {
			try {
				bridge.callHandler('callNative', requestData, (responseData) => {
					console.log('[AndroidBridge] 收到 callNative 响应:', JSON.stringify({
						callNative: 'callNative',
						functionName,
						body: responseData
					}));
					
					const result = responseData || this.getDefaultValue(functionName);
					callback?.(result);
					resolve(result);
				});
			} catch (error) {
				console.error(`[AndroidBridge] 调用Android方法 ${functionName} 时发生异常:`, error);
				const defaultValue = this.getDefaultValue(functionName);
				callback?.(defaultValue);
				reject(error);
			}
		});
	}

	// 获取默认值
	getDefaultValue(functionName) {
		const defaults = {
			agreementUrl: '',
			privacyUrl: '',
			beianCode: '',
			websiteRegistrationNumber: '',
			versionCode: '1.0.0',
			avatarImg: null,
			// 原生方法名映射
			getUserAgreementUrl: '',
			getPrivacyPolicyUrl: '',
			getWebsiteRegistrationNumber: '',
			getAppVersion: '1.0.0'
		};
		return defaults[functionName] || null;
	}

	// 核心方法：调用Android选择并裁剪头像
	selectAndCropAvatar(callback) {
		if (!this.isAndroid) {
			callback({
				success: false,
				data: null,
				msg: '非Android环境，无法选择头像'
			});
			return;
		}
		
		const bridge = this.getBridge();
		if (!bridge) {
			callback({
				success: false,
				data: null,
				msg: 'WebViewJavascriptBridge不存在'
			});
			return;
		}
		
		this.avatarCallback = callback;
		// 调用avatarImg功能
		bridge.callHandler('callNative', {
			functionName: 'avatarImg'
		}, (responseData) => {
			// avatarImg是异步操作，结果通过callJs回调处理
		});
	}

	// 获取用户协议地址（原生交互方式）
	// 直接返回字符串，同步调用
	// 使用方式: const url = androidBridge.getUserAgreementUrl();
	getUserAgreementUrl() {
		return this.callAndroidMethod('getUserAgreementUrl');
	}

	// 获取隐私政策地址（原生交互方式）
	// 直接返回字符串，同步调用
	// 使用方式: const url = androidBridge.getPrivacyPolicyUrl();
	getPrivacyPolicyUrl() {
		return this.callAndroidMethod('getPrivacyPolicyUrl');
	}

	// 获取备案号（WebViewJavascriptBridge 交互方式）
	// 返回Promise，resolve的值就是备案号字符串
	// 使用方式: const code = await androidBridge.getWebsiteRegistrationNumber();
	getWebsiteRegistrationNumber(callback) {
		return this.callNativeMethod('filingNumber', callback).then(result =>
			typeof result === 'string' ? result : (result || '')
		);
	}

	// 获取用户协议地址（WebViewJavascriptBridge 交互方式）
	// 返回Promise，resolve的值就是协议地址字符串
	// 使用方式: const url = await androidBridge.getUserAgreementUrls();
	getUserAgreementUrls() {
		return this.callNativeMethod('agreementUrl').then(result => 
			typeof result === 'string' ? result : (result || '')
		);
	}

	// 获取隐私政策地址（WebViewJavascriptBridge 交互方式）
	// 返回Promise，resolve的值就是协议地址字符串
	// 使用方式: const url = await androidBridge.getPrivacyPolicyUrls();
	getPrivacyPolicyUrls() {
		return this.callNativeMethod('privacyUrl').then(result => 
			typeof result === 'string' ? result : (result || '')
		);
	}

	// 获取应用版本号
	getAppVersion(callback) {
		return this.callNativeMethod('versionCode', callback);
	}
}

const androidBridge = new AndroidBridge();
export default androidBridge;