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
			// 降级方案：使用全局函数
			this.registerGlobalCallbacks();
			return;
		}

		// 使用 WebViewJavascriptBridge 的 registerHandler 注册回调
		// 接收Android返回的裁剪后头像数据
		bridge.registerHandler('onAvatarSelected', (data, responseCallback) => {
			console.log('[AndroidBridge] 收到头像选择回调 - onAvatarSelected, 数据:', data);
			try {
				// data 可能是字符串，需要解析
				const avatarData = typeof data === 'string' ? JSON.parse(data) : data;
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
					responseCallback('success');
				}
			} catch (error) {
				console.error('[AndroidBridge] 解析头像数据失败:', error);
				if (this.avatarCallback) {
					this.avatarCallback({
						success: false,
						data: null,
						msg: '解析头像数据失败'
					});
					this.avatarCallback = null;
				}
			}
		});

		// 接收裁剪失败回调
		bridge.registerHandler('onAvatarSelectFailed', (data, responseCallback) => {
			console.log('[AndroidBridge] 收到头像选择失败回调 - onAvatarSelectFailed, 数据:', data);
			if (this.avatarCallback) {
				const errorMsg = typeof data === 'string' ? data : (data?.msg || '选择并裁剪头像失败');
				this.avatarCallback({
					success: false,
					data: null,
					msg: errorMsg
				});
				this.avatarCallback = null;
			}
			
			// 响应 Android 端
			if (responseCallback) {
				responseCallback('received');
			}
		});

		console.log('[AndroidBridge] 已注册 WebViewJavascriptBridge 回调处理器');
	}

	// 降级方案：使用全局函数（当 WebViewJavascriptBridge 不可用时）
	registerGlobalCallbacks() {
		// 接收Android返回的裁剪后头像数据
		window.onAvatarSelected = (avatarData) => {
			console.log('[AndroidBridge] 收到头像选择回调 - window.onAvatarSelected, 数据:', avatarData);
			if (this.avatarCallback) {
				try {
					const { url, base64, fileName } = JSON.parse(avatarData || '{}');
					this.avatarCallback({
						success: !!url || !!base64,
						data: { url, base64, fileName },
						msg: ''
					});
					this.avatarCallback = null;
				} catch (error) {
					console.error('[AndroidBridge] 解析头像数据失败:', error);
					this.avatarCallback({
						success: false,
						data: null,
						msg: '解析头像数据失败'
					});
					this.avatarCallback = null;
				}
			}
		};

		// 接收裁剪失败回调
		window.onAvatarSelectFailed = (errorMsg) => {
			console.log('[AndroidBridge] 收到头像选择失败回调 - window.onAvatarSelectFailed, 数据:', errorMsg);
			if (this.avatarCallback) {
				this.avatarCallback({
					success: false,
					data: null,
					msg: errorMsg || '选择并裁剪头像失败'
				});
				this.avatarCallback = null;
			}
		};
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