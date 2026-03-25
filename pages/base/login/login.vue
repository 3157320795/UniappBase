<template>
	<view class="container">
		<view class="login-header">
			<image class="header-bg" src="/static/sheepfold/bg-header.png" mode="scaleToFill"></image>
			
			<view class="header-text-group">
				<text class="sub-title">LOGIN</text>
				<text class="main-title">登录</text>
			</view>
		</view>

		<view class="card-wrapper">
			<view class="login-card">
				<view class="card-title">账号登录</view>

				<view class="form-group">
					<view class="input-item">
						<text class="input-label">账号</text>
						<view class="input-box">
							<input class="real-input" v-model="username" type="text" placeholder="请输入用户名"
								placeholder-class="input-placeholder" />
						</view>
					</view>

					<view class="input-item">
						<text class="input-label">密码</text>
						<view class="input-box">
							<input class="real-input" v-model="password" type="password" placeholder="请输入密码"
								placeholder-class="input-placeholder" />
						</view>
					</view>

				</view>
				<view class="login-article">
					<view class="agreement-content">
						<view class="agreement-checkbox" @click="toggleAgreement">
							<uni-icons 
								:type="agreement ? 'checkbox-filled' : 'circle'" 
								:size="24" 
								:color="agreement ? '#FF9500' : '#8E8E93'">
							</uni-icons>
						</view>
						<view class="agreement-text">
							<text class="agreement-desc">我已阅读并同意</text>
							<text class="agreement-link" @click="navigateToxieyi(0)">《用户协议》</text>
							<text class="agreement-desc">和</text>
							<text class="agreement-link" @click="navigateToxieyi(1)">《隐私协议》</text>
						</view>
					</view>
				</view>

				<button class="login-btn" hover-class="btn-hover" @click="handleLogin">
					立即登录
				</button>

				<view class="register-link" @click="navigateToRegister">
					<text class="text-gray">还没有账号？</text>
					<text class="text-highlight">立即注册</text>
				</view>

				<view class="footer-info">
					<text v-if="websiteRegistrationNumber" class="copyright">{{ websiteRegistrationNumber }}</text>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
	import androidBridge from '@/utils/androidBridge';
	export default {
		data() {
			return {
				username: '', // 登录用户名
				password: '', // 登录密码
				agreement: false, // 协议同意状态
				agreementUrl: '', // 用户协议URL
				privacyUrl: '', // 隐私协议URL
				websiteRegistrationNumber: ''
			}
		},
		onLoad() {
			this.loadWebsiteRegistrationNumber();
		},
		methods: {
			// 登录逻辑 (保持您原有的逻辑不变)
			handleLogin() {
				// 简单验证
				if (!this.username.trim()) {
					uni.showToast({
						title: '用户名不能为空哦~',
						icon: 'none'
					});
					return;
				}
				if (!this.password.trim()) {
					uni.showToast({
						title: '密码不能为空哦~',
						icon: 'none'
					});
					return;
				}
				// 验证协议同意状态
				if (!this.agreement) {
					uni.showToast({
						title: '请先阅读并同意用户协议和隐私协议',
						icon: 'none'
					});
					return;
				}

				// 从本地存储查询用户数据
				try {
					const userListStr = uni.getStorageSync('user_registration_list');
					if (!userListStr) {
						uni.showToast({
							title: '未找到注册用户，请先注册',
							icon: 'none'
						});
						return;
					}

					const userList = JSON.parse(userListStr);
					const trimmedUsername = this.username.trim();
					const trimmedPassword = this.password.trim();

					// 查找匹配的用户
					const user = userList.find(u => u.username === trimmedUsername);
					if (!user) {
						uni.showToast({
							title: '用户名不存在，请先注册',
							icon: 'none'
						});
						return;
					}

					// 验证密码
					if (user.password !== trimmedPassword) {
						uni.showToast({
							title: '密码错误，请重新输入',
							icon: 'none'
						});
						return;
					}

					// 登录成功，保存登录状态到本地存储
					uni.setStorageSync('isLogin', true);
					// 保存用户名和昵称
					uni.setStorageSync('username', trimmedUsername);
					uni.setStorageSync('userNickname', user.nickname || trimmedUsername);
				} catch (error) {
					console.error('登录验证失败:', error);
					uni.showToast({
						title: '登录验证失败，请重试',
						icon: 'none'
					});
					return;
				}

				// 显示成功提示
				uni.showToast({
					title: '登录成功！',
					icon: 'success',
					duration: 1500
				});

				// 延迟后关闭当前页面并跳转到首页
				setTimeout(() => {
					uni.reLaunch({
						url: '/pages/page1/index',
						success: () => {
							console.log('跳转首页成功');
						},
						fail: (err) => {
							console.error('reLaunch 失败，尝试 redirectTo:', err);
							uni.redirectTo({
								url: '/pages/page1/index',
								fail: (err2) => {
									console.error('redirectTo 也失败，尝试 navigateTo:', err2);
									uni.navigateTo({
										url: '/pages/page1/index',
										fail: (err3) => {
											console.error('所有跳转方式都失败:', err3);
											uni.showToast({
												title: '跳转失败，请手动返回',
												icon: 'none'
											});
										}
									});
								}
							});
						}
					});
				}, 1500);
			},
			// 跳转到注册页面
			navigateToRegister() {
				uni.navigateTo({
					url: '/pages/base/register/register'
				});
			},
			// 切换协议同意状态（直接切换，最可靠）
			toggleAgreement() {
				this.agreement = !this.agreement;
			},
			async getUserAgreementUrl() {
				if (!(androidBridge.isReady || androidBridge.isAndroid)) return false;
				let url = '';
				if (typeof androidBridge.getUserAgreementUrl === 'function') {
					url = androidBridge.getUserAgreementUrl() || '';
				}
				if (!url && typeof androidBridge.getUserAgreementUrls === 'function') {
					url = await androidBridge.getUserAgreementUrls();
				}
				this.agreementUrl = url || '';
				return !!this.agreementUrl;
			},
			async getPrivacyPolicyUrl() {
				if (!(androidBridge.isReady || androidBridge.isAndroid)) return false;
				let url = '';
				if (typeof androidBridge.getPrivacyPolicyUrl === 'function') {
					url = androidBridge.getPrivacyPolicyUrl() || '';
				}
				if (!url && typeof androidBridge.getPrivacyPolicyUrls === 'function') {
					url = await androidBridge.getPrivacyPolicyUrls();
				}
				this.privacyUrl = url || '';
				return !!this.privacyUrl;
			},
			async navigateToxieyi(index) {
				if (index === 0 || index === 1) {
					const isOk = index === 0 ? await this.getUserAgreementUrl() : await this.getPrivacyPolicyUrl();
					const url = index === 0 ? this.agreementUrl : this.privacyUrl;
					if (isOk) {
						if (url && url.startsWith('http')) {
							uni.navigateTo({
								url: index === 0
									? `/pages/profile/agreement?type=agreement&url=${encodeURIComponent(url)}`
									: `/pages/profile/agreement?type=privacy&url=${encodeURIComponent(url)}`
							});
						} else {
							uni.showToast({ title: '文档还没准备好哦', icon: 'none' });
						}
					} else {
						uni.showToast({ title: '仅支持在APP查看哦', icon: 'none' });
					}
				} else if (index === 2) {
					uni.setClipboardData({
						data: '103384911',
						success: () => uni.showToast({ title: '群号已复制，请前往QQ', icon: 'none' })
					});
				}
			},
			async loadWebsiteRegistrationNumber() {
				try {
					const beianCode = await androidBridge.getWebsiteRegistrationNumber();
					if (beianCode) {
						this.websiteRegistrationNumber = beianCode;
					}
				} catch (error) {
					console.error('获取备案号失败:', error);
				}
			}

		}
	}
</script>

<style lang="scss" scoped>
	/* 核心配色变量 - 与其他页面一致的金色系 */
	$primary-gold: #FFD60A;
	$secondary-gold: #FF9500;
	$bg-gradient-start: #FFF9F0; 
	$bg-gradient-mid: #FFF5E1;   
	$bg-gradient-end: #F2F2F7;
	$text-main: #1C1C1E;
	$text-sub: #8E8E93;
	$input-bg: #F8F9FB;

	page {
		background: linear-gradient(180deg, $bg-gradient-start 0%, $bg-gradient-mid 40%, $bg-gradient-end 100%);
	}

	.container {
		min-height: 100vh;
		position: relative;
		display: flex;
		flex-direction: column;
	}

	/* 顶部头部：加大高度，做弧线设计 */
	.login-header {
		position: relative;
		width: 100%;
		height: 460rpx;
		/* 增加高度以容纳卡片重叠 */
		background: linear-gradient(135deg, rgba(255, 149, 0, 0.15) 0%, rgba(255, 214, 10, 0.1) 100%);
		overflow: hidden;
		display: flex;
		flex-direction: column;
		align-items: center;
		padding-top: 80rpx;

		.header-bg {
			position: absolute;
			top: 0;
			left: 0;
			width: 100%;
			height: 100%;
			opacity: 0.1;
			z-index: 1;
		}

		/* 模拟Logo区域 */
		.logo-circle {
			width: 120rpx;
			height: 120rpx;
			background: rgba(255, 255, 255, 0.1);
			border-radius: 50%;
			display: flex;
			align-items: center;
			justify-content: center;
			border: 2rpx solid rgba(255, 255, 255, 0.2);
			margin-bottom: 30rpx;
			z-index: 2;
			backdrop-filter: blur(10px);

			.logo-text {
				color: $secondary-gold;
				font-size: 36rpx;
				font-weight: 900;
				letter-spacing: 2rpx;
			}
		}

		.header-text-group {
			z-index: 2;
			margin-top: 80rpx;
			text-align: center;

			.sub-title {
				font-size: 24rpx;
				color: #ffa807;
				letter-spacing: 4rpx;
				text-transform: uppercase;
				display: block;
				margin-bottom: 10rpx;
			}

			.main-title {
				font-size: 52rpx;
				color: #ffa807;
				font-weight: bold;
				letter-spacing: 2rpx;
			}
		}
	}

	/* 悬浮卡片容器 */
	.card-wrapper {
		padding: 0 40rpx;
		margin-top: -100rpx;
		/* 核心：负边距实现重叠效果 */
		z-index: 10;
		position: relative;
	}

	.login-card {
		background-color: #fff;
		border-radius: 40rpx;
		padding: 50rpx 40rpx;
		box-shadow: 0 20rpx 60rpx rgba(0, 0, 0, 0.08);

		.card-title {
			font-size: 36rpx;
			font-weight: bold;
			color: $text-main;
			margin-bottom: 50rpx;
			padding-left: 10rpx;
			border-left: 8rpx solid $secondary-gold;
			line-height: 1;
		}

		.form-group {
			margin-bottom: 40rpx;
		}

		.input-item {
			margin-bottom: 30rpx;

			.input-label {
				font-size: 26rpx;
				color: $text-main;
				font-weight: 600;
				margin-bottom: 15rpx;
				display: block;
				margin-left: 10rpx;
			}

			.input-box {
				background-color: $input-bg;
				border-radius: 24rpx;
				padding: 24rpx 30rpx;
				transition: all 0.3s;
				border: 2rpx solid transparent;

				/* 输入框聚焦时的效果（如果支持hover） */
				&:active {
					background-color: #fff;
					border-color: rgba($secondary-gold, 0.3);
				}

				.real-input {
					font-size: 30rpx;
					color: $text-main;
					width: 100%;
				}

				.input-placeholder {
					color: #C0C4CC;
					font-size: 28rpx;
				}
			}
		}

		/* 登录按钮优化 */
		.login-btn {
			width: 100%;
			height: 100rpx;
			line-height: 100rpx;
			background: linear-gradient(90deg, $secondary-gold 0%, $primary-gold 100%);
			color: #fff;
			font-size: 34rpx;
			font-weight: bold;
			border-radius: 50rpx;
			/* 胶囊形状 */
			border: none;
			box-shadow: 0 10rpx 30rpx rgba(255, 149, 0, 0.3);
			margin-top: 50rpx;
			transition: transform 0.1s;

			&::after {
				border: none;
			}
		}

		/* 按钮点击态 */
		.btn-hover {
			transform: scale(0.98);
			opacity: 0.9;
		}

		/* 注册链接优化 */
		.register-link {
			text-align: center;
			margin-top: 40rpx;
			padding: 20rpx 0;

			.text-gray {
				font-size: 26rpx;
				color: $text-sub;
			}

			.text-highlight {
				font-size: 26rpx;
				color: $secondary-gold;
				font-weight: 600;
				margin-left: 10rpx;
			}
		}
	}

	/* 表单下方备案号 */
	.footer-info {
		margin-top: 40rpx;
		padding: 20rpx 0 40rpx;
		text-align: center;

		.copyright {
			font-size: 24rpx;
			color: #C0C4CC;
			font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
		}
	}

	/* 协议同意区域优化 */
	.login-article {
		margin: 30rpx 0 20rpx;
		padding: 0 10rpx;
	}

	.agreement-content {
		display: flex;
		align-items: center;
		flex-wrap: nowrap;
		gap: 16rpx;
	}

	.agreement-checkbox {
		flex-shrink: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		cursor: pointer;
		padding: 4rpx;
		transition: transform 0.2s;
		&:active {
			transform: scale(0.9);
		}
	}

	.agreement-text {
		flex: 1;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		line-height: 1.5;
		min-width: 0;
	}

	.agreement-desc {
		font-size: 24rpx;
		color: $text-sub;
		margin: 0 4rpx;
	}

	.agreement-link {
		font-size: 24rpx;
		color: $secondary-gold;
		margin: 0 4rpx;
		cursor: pointer;
		text-decoration: underline;
		transition: color 0.2s;

		&:active {
			color: $primary-gold;
			opacity: 0.8;
		}
	}
</style>