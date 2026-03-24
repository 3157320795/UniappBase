// utils/androidBridge.js
class AndroidBridge {
	constructor() {
		this.isAndroid = this.checkIsAndroid();
		console.log(this.isAndroid)
		this.isReady = false;
		this.avatarCallback = null;
		this.imageCallback = null;
		this.init();
	}

	checkIsAndroid() {
		return typeof navigator !== 'undefined' &&
			navigator.userAgent &&
			navigator.userAgent.toLowerCase().includes('android');
	}

	init() {
		if (this.isAndroid) {
			this.waitForBridge(() => {
				this.isReady = true;
				this.registerAndroidCallback();
				console.log('AndroidBridge初始化完成');
			});
		}
	}

	waitForBridge(callback, timeout = 5000) {
		let startTime = Date.now();
		const checkBridge = () => {
			if (window.AndroidBridge) {
				callback && callback();
			} else if (Date.now() - startTime < timeout) {
				setTimeout(checkBridge, 100);
			} else {
				console.warn('AndroidBridge初始化超时');
			}
		};
		checkBridge();
	}

	// 注册Android回调方法
	registerAndroidCallback() {
		// 接收Android返回的裁剪后头像数据
		window.onAvatarSelected = (avatarData) => {
			console.log('Android返回的裁剪后头像数据：', avatarData);
			if (this.avatarCallback) {
				const { url, base64, fileName } = JSON.parse(avatarData || '{}');
				this.avatarCallback({
					success: !!url || !!base64,
					data: { url, base64, fileName },
					msg: ''
				});
				this.avatarCallback = null;
			}
		};

		// 接收裁剪失败回调
		window.onAvatarSelectFailed = (errorMsg) => {
			if (this.avatarCallback) {
				this.avatarCallback({
					success: false,
					data: null,
					msg: errorMsg || '选择并裁剪头像失败'
				});
				this.avatarCallback = null;
			}
		};

		// 仅选择图片（不裁剪）成功回调
		window.onImageSelected = (imageData) => {
			if (this.imageCallback) {
				try {
					const data = typeof imageData === 'string' ? JSON.parse(imageData || '{}') : (imageData || {});
					const { url, base64, fileName } = data;
					this.imageCallback({
						success: !!(url || base64),
						data: { url, base64, fileName },
						msg: ''
					});
				} catch (e) {
					this.imageCallback({ success: false, data: null, msg: '解析图片数据失败' });
				}
				this.imageCallback = null;
			}
		};

		// 仅选择图片失败回调
		window.onImageSelectFailed = (errorMsg) => {
			if (this.imageCallback) {
				this.imageCallback({
					success: false,
					data: null,
					msg: errorMsg || '选择图片失败'
				});
				this.imageCallback = null;
			}
		};
	}

	// 安全调用Android方法
	callAndroidMethod(methodName, ...args) {
		if (!this.isAndroid) {
			console.warn('当前不在Android环境');
			return this.getDefaultValue(methodName);
		}
		if (!window.AndroidBridge) {
			console.error('AndroidBridge未初始化');
			return this.getDefaultValue(methodName);
		}
		try {
			if (typeof window.AndroidBridge[methodName] === 'function') {
				return window.AndroidBridge[methodName](...args);
			} else {
				console.error(`AndroidBridge.${methodName} 方法不存在`);
				return this.getDefaultValue(methodName);
			}
		} catch (error) {
			console.error(`调用Android方法 ${methodName} 失败:`, error);
			return this.getDefaultValue(methodName);
		}
	}

	// 获取默认值
	getDefaultValue(methodName) {
		const defaults = {
			getUserAgreementUrl: '',
			getPrivacyPolicyUrl: '',
			getAppVersion: '1.0.0',
			getWebsiteRegistrationNumber: '',
			selectAndCropAvatar: null,
			selectImage: null
		};
		return defaults[methodName] || null;
	}

	sleep(ms) {
		return new Promise((resolve) => setTimeout(resolve, ms));
	}

	// 通过统一分发通道调用原生（对应 Android 侧 callNative handler）
	callNativeDispatch(functionName, body = {}) {
		return new Promise((resolve) => {
			if (!this.isAndroid || !window.WebViewJavascriptBridge || typeof window.WebViewJavascriptBridge.callHandler !== 'function') {
				resolve('');
				return;
			}
			try {
				const payload = JSON.stringify({ functionName, body: JSON.stringify(body) });
				window.WebViewJavascriptBridge.callHandler('callNative', payload, (response) => {
					resolve(response || '');
				});
			} catch (error) {
				console.error(`分发调用 ${functionName} 失败:`, error);
				resolve('');
			}
		});
	}

	// 检查并申请相册权限
	checkAlbumPermission(callback) {
		if (!this.isAndroid) {
			return callback('not_android');
		}
		if (!this.isReady) {
			return callback('bridge_not_ready');
		}
		// 注册一个一次性的回调，用于接收原生权限检查的结果
		window.onCheckAlbumPermissionResult = (status) => {
			callback(status); // status 可能为 'granted', 'denied', 'permanently_denied'
			delete window.onCheckAlbumPermissionResult; // 用完即删
		};
		// 调用原生方法，这个方法需要原生工程师实现
		this.callAndroidMethod('checkAndRequestAlbumPermission');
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
		if (!this.isReady) {
			callback({
				success: false,
				data: null,
				msg: 'AndroidBridge尚未初始化完成'
			});
			return;
		}
		this.avatarCallback = callback;
		this.callAndroidMethod('selectAndCropAvatar');
	}

	/**
	 * 仅选择图片（不裁剪），适用于马匹图片等
	 */
	selectImage(callback) {
		if (!this.isAndroid) {
			callback({
				success: false,
				data: null,
				msg: '非 Android 环境，无法选择图片'
			});
			return;
		}
		if (!this.isReady) {
			callback({
				success: false,
				data: null,
				msg: 'AndroidBridge 尚未初始化完成'
			});
			return;
		}
		this.imageCallback = callback;
		this.callAndroidMethod('selectImage');
	}

	// 原有方法保留
	getUserAgreementUrl() { return this.callAndroidMethod('getUserAgreementUrl'); }
	getPrivacyPolicyUrl() { return this.callAndroidMethod('getPrivacyPolicyUrl'); }
	showToast(message) { return this.callAndroidMethod('showToast', message); }
	getAppVersion() { return this.callAndroidMethod('getAppVersion'); }
	getWebsiteRegistrationNumberDirect() {
		return this.callAndroidMethod('getWebsiteRegistrationNumber');
	}
	async getWebsiteRegistrationNumber() {
		if (!this.isAndroid) return '';

		// 启动早期桥可能未完成初始化，这里做短暂重试
		for (let i = 0; i < 6; i++) {
			if (this.isReady || window.AndroidBridge) break;
			await this.sleep(150);
		}

		// 桥就绪优先走分发
		if (this.isReady) {
			const distributedResult = await this.callNativeDispatch('beianCode');
			if (distributedResult) return distributedResult;
		}

		// 桥未就绪或分发未返回时走直调兜底
		return this.getWebsiteRegistrationNumberDirect() || '';
	}
}

const androidBridge = new AndroidBridge();
export default androidBridge;