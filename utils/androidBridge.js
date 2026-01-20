// utils/androidBridge.js
class AndroidBridge {
	constructor() {
		this.isAndroid = this.checkIsAndroid();
		console.log(this.isAndroid)
		this.avatarCallback = null;
		this.registerAndroidCallback();
	}

	checkIsAndroid() {
		// 方法1: 检查 userAgent
		if (typeof navigator !== 'undefined' && navigator.userAgent) {
			const ua = navigator.userAgent.toLowerCase();
			console.log('[AndroidBridge] userAgent:', navigator.userAgent);
			if (ua.includes('android')) {
				return true;
			}
		}
		
		// 方法2: 检查 WebViewJavascriptBridge 是否存在（Android WebView 特有）
		if (typeof window !== 'undefined' && window.WebViewJavascriptBridge) {
			console.log('[AndroidBridge] 检测到 WebViewJavascriptBridge，判断为 Android 环境');
			return true;
		}
		
		// 方法3: 检查 uni-app 平台信息（如果可用）
		if (typeof uni !== 'undefined' && uni.getSystemInfoSync) {
			try {
				const systemInfo = uni.getSystemInfoSync();
				console.log('[AndroidBridge] 系统信息:', systemInfo);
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

	// 注册Android回调方法
	registerAndroidCallback() {
		const bridge = this.getBridge();
		if (!bridge) {
			console.warn('[AndroidBridge] WebViewJavascriptBridge不存在，无法注册回调');
			return;
		}

		// 使用统一的 callJs handler 接收所有回调
		bridge.registerHandler('callJs', (requestData, responseCallback) => {
			console.log('[AndroidBridge] 收到 callJs 回调, 数据:', requestData);
			
			try {
				// 解析请求数据
				const data = typeof requestData === 'string' ? JSON.parse(requestData) : requestData;
				const { functionName, body } = data || {};
				
				if (!functionName) {
					console.warn('[AndroidBridge] callJs 回调缺少 functionName');
					if (responseCallback) {
						responseCallback({ success: false, msg: '缺少 functionName' });
					}
					return;
				}
				
				// 从 body 字段中获取参数
				// body 可能是字符串（需要解析）或对象（直接使用）
				let params = {};
				if (body) {
					if (typeof body === 'string') {
						try {
							params = JSON.parse(body);
						} catch (e) {
							console.warn('[AndroidBridge] body 字符串解析失败，尝试作为普通字符串处理:', e);
							// 如果解析失败，可能是普通字符串，包装成对象
							params = { data: body };
						}
					} else if (typeof body === 'object') {
						params = body;
					}
				}
				
				console.log('[AndroidBridge] 解析后的参数:', params);
				
				// 根据 functionName 分发到对应的处理函数
				this.handleJsCallback(functionName, params, responseCallback);
			} catch (error) {
				console.error('[AndroidBridge] 解析 callJs 回调数据失败:', error);
				if (responseCallback) {
					responseCallback({ success: false, msg: '解析数据失败' });
				}
			}
		});

		console.log('[AndroidBridge] 已注册 callJs 回调处理器');
	}

	// 处理 JS 回调的统一方法
	handleJsCallback(functionName, params, responseCallback) {
		console.log(`[AndroidBridge] 处理回调 - functionName: ${functionName}, params:`, params);
		
		switch (functionName) {
			case 'onAvatarSelected':
				this.handleAvatarSelected(params, responseCallback);
				break;
			case 'onAvatarSelectFailed':
				this.handleAvatarSelectFailed(params, responseCallback);
				break;
			default:
				console.warn(`[AndroidBridge] 未知的 functionName: ${functionName}`);
				if (responseCallback) {
					responseCallback({ success: false, msg: `未知的 functionName: ${functionName}` });
				}
		}
	}

	// 处理头像选择成功回调
	handleAvatarSelected(params, responseCallback) {
		console.log('[AndroidBridge] 处理头像选择成功回调, 数据:', params);
		try {
			// params 可能包含 url, base64, fileName，或者整个数据在 params.data 中
			const avatarData = params.data || params;
			const { url, base64, fileName } = avatarData || {};
			
			if (this.avatarCallback) {
				this.avatarCallback({
					success: !!url || !!base64,
					data: { url, base64, fileName },
					msg: ''
				});
				this.avatarCallback = null;
			}
			
			// 响应 Android 端
			if (responseCallback) {
				responseCallback({ success: true, msg: '头像选择回调已处理' });
			}
		} catch (error) {
			console.error('[AndroidBridge] 处理头像选择回调失败:', error);
			if (this.avatarCallback) {
				this.avatarCallback({
					success: false,
					data: null,
					msg: '解析头像数据失败'
				});
				this.avatarCallback = null;
			}
			if (responseCallback) {
				responseCallback({ success: false, msg: '处理失败' });
			}
		}
	}

	// 处理头像选择失败回调
	handleAvatarSelectFailed(params, responseCallback) {
		console.log('[AndroidBridge] 处理头像选择失败回调, 数据:', params);
		if (this.avatarCallback) {
			const errorMsg = params.msg || params.error || params.data || '选择并裁剪头像失败';
			this.avatarCallback({
				success: false,
				data: null,
				msg: errorMsg
			});
			this.avatarCallback = null;
		}
		
		// 响应 Android 端
		if (responseCallback) {
			responseCallback({ success: true, msg: '失败回调已处理' });
		}
	}

	// 使用JsBridge调用Android方法
	callNativeMethod(functionName, callback) {
		console.log(`[AndroidBridge] 开始调用Native方法: ${functionName}`);
		
		if (!this.isAndroid) {
			console.warn(`[AndroidBridge] 当前不在Android环境，无法调用: ${functionName}`);
			const defaultValue = this.getDefaultValue(functionName);
			console.log(`[AndroidBridge] 返回默认值:`, defaultValue);
			if (callback) {
				callback(defaultValue);
			}
			return Promise.resolve(defaultValue);
		}
		
		const bridge = this.getBridge();
		if (!bridge) {
			console.warn(`[AndroidBridge] WebViewJavascriptBridge不存在，无法调用: ${functionName}`);
			const defaultValue = this.getDefaultValue(functionName);
			if (callback) {
				callback(defaultValue);
			}
			return Promise.resolve(defaultValue);
		}
		
		const requestData = {
			functionName: functionName
		};
		console.log(`[AndroidBridge] 准备调用callHandler，参数:`, JSON.stringify(requestData));
		
		return new Promise((resolve, reject) => {
			try {
				console.log(`[AndroidBridge] 正在调用bridge.callHandler('callNative', ...)`);
				bridge.callHandler('callNative', requestData, (responseData) => {
					console.log(`[AndroidBridge] 收到Native响应 - functionName: ${functionName}, responseData:`, responseData);
					const result = responseData || this.getDefaultValue(functionName);
					console.log(`[AndroidBridge] 处理后的结果:`, result);
					if (callback) {
						console.log(`[AndroidBridge] 执行回调函数`);
						callback(result);
					}
					resolve(result);
				});
			} catch (error) {
				console.error(`[AndroidBridge] 调用Android方法 ${functionName} 时发生异常:`, error);
				console.error(`[AndroidBridge] 错误堆栈:`, error.stack);
				const defaultValue = this.getDefaultValue(functionName);
				console.log(`[AndroidBridge] 异常情况下返回默认值:`, defaultValue);
				if (callback) {
					callback(defaultValue);
				}
				reject(error);
			}
		});
	}

	// 获取默认值
	getDefaultValue(functionName) {
		const defaults = {
			agreementUrl: '',
			privacyUrl: '',
			versionCode: '1.0.0',
			avatarImg: null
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
			// avatarImg是异步操作，结果通过window.onAvatarSelected回调
			console.log('头像选择已触发');
		});
	}

	// 获取用户协议地址
	// 返回Promise，resolve的值就是协议地址字符串
	// 使用方式: const url = await androidBridge.getUserAgreementUrl();
	getUserAgreementUrl() {
		return this.callNativeMethod('agreementUrl').then(result => {
			// 确保返回的是字符串格式的地址
			return typeof result === 'string' ? result : (result || '');
		});
	}

	// 获取隐私政策地址
	// 返回Promise，resolve的值就是协议地址字符串
	// 使用方式: const url = await androidBridge.getPrivacyPolicyUrl();
	getPrivacyPolicyUrl() {
		return this.callNativeMethod('privacyUrl').then(result => {
			// 确保返回的是字符串格式的地址
			return typeof result === 'string' ? result : (result || '');
		});
	}

	// 获取应用版本号
	getAppVersion(callback) {
		return this.callNativeMethod('versionCode', callback);
	}
}

const androidBridge = new AndroidBridge();
export default androidBridge;