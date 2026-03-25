<template>
	<view class="container">
		<view class="register-header">
			<image class="header-bg" src="/static/sheepfold/bg-header.png" mode="scaleToFill"></image>
			<view class="header-title">
				<text class="main-title">Demo</text>
				<view class="sub-title-wrapper">
					<text class="sub-title">新用户注册</text>
					<text class="sub-icon">🎉</text>
				</view>
			</view>
		</view>

		<view class="register-form">
			<view class="form-item">
				<view class="item-header">
					<text class="item-label">用户名</text>
				</view>
				<input 
					class="item-input" 
					v-model="username" 
					type="text" 
					placeholder="请设置登录用户名"
					placeholder-class="input-placeholder"
				/>
				<view class="input-underline"></view>
			</view>

			<view class="form-item">
				<view class="item-header">
					<text class="item-label">密码</text>
					</view>
				<input 
					class="item-input" 
					v-model="password" 
					type="password" 
					placeholder="请输入密码（至少6位）"
					placeholder-class="input-placeholder"
				/>
				<view class="password-tip" v-if="passwordTip">
					<text :class="['tip-text', passwordTipType]">{{ passwordTip }}</text>
				</view>
			</view>

			<view class="form-item">
				<view class="item-header">
					<text class="item-label">昵称</text>
				</view>
				<input 
					class="item-input" 
					v-model="nickname" 
					type="text" 
					placeholder="请设置显示昵称（2-10个字）"
					placeholder-class="input-placeholder"
				/>
			</view>

			<view class="register-article">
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

			<button class="register-btn" @click="handleRegister">
				立即注册
				<text class="btn-icon">➜</text>
			</button>

			<view class="login-link" @click="navigateToLogin">
				<text class="link-text">已有账号？<text class="highlight">立即登录</text></text>
			</view>

			<view class="footer-info">
				<text v-if="websiteRegistrationNumber" class="copyright">{{ websiteRegistrationNumber }}</text>
			</view>
		</view>
	</view>
</template>

<script>
	import androidBridge from '@/utils/androidBridge';
	export default {
		data() {
			return {
				username: '',    // 注册用户名
				password: '',    // 注册密码
				nickname: '',    // 昵称
				passwordTip: '', // 密码提示
				passwordTipType: '', // 提示类型：success/warning/error
				agreement: false, // 协议同意状态
				agreementUrl: '', // 用户协议URL
				privacyUrl: '', // 隐私协议URL
				websiteRegistrationNumber: ''
			}
		},
		onLoad() {
			this.loadWebsiteRegistrationNumber();
		},
		watch: {
			// 实时校验密码复杂度
			password(val) {
				this.checkPasswordStrength(val);
			}
		},
		methods: {
			// 密码校验（仅检查长度）
			checkPasswordStrength(val) {
				if (!val) {
					this.passwordTip = '';
					return;
				}
				
				// 只检查长度是否大于6位
				if (val.length >= 6) {
					this.passwordTip = '密码格式正确 ✅';
					this.passwordTipType = 'success';
				} else {
					this.passwordTip = '密码至少需要6位';
					this.passwordTipType = 'error';
				}
			},
			// 注册逻辑
			handleRegister() {
				// 1. 用户名校验
				if (!this.username.trim()) {
					uni.showToast({ title: '用户名不能为空哦~', icon: 'none' });
					return;
				}
				const usernameReg = /^[a-zA-Z0-9_]{4,20}$/;
				if (!usernameReg.test(this.username)) {
					uni.showToast({ title: '用户名仅支持字母/数字/下划线（4-20位）', icon: 'none' });
					return;
				}

				// 2. 密码校验（只检查长度大于6位）
				if (!this.password.trim()) {
					uni.showToast({ title: '密码不能为空哦~', icon: 'none' });
					return;
				}
				if (this.password.trim().length < 6) {
					uni.showToast({ title: '密码至少需要6位', icon: 'none' });
					return;
				}

				// 3. 昵称校验
				if (!this.nickname.trim()) {
					uni.showToast({ title: '昵称不能为空哦~', icon: 'none' });
					return;
				}
				if (this.nickname.length < 2 || this.nickname.length > 10) {
					uni.showToast({ title: '昵称需2-10个字哦~', icon: 'none' });
					return;
				}

				// 4. 验证协议同意状态
				if (!this.agreement) {
					uni.showToast({ title: '请先阅读并同意用户协议和隐私协议', icon: 'none' });
					return;
				}

				// 5. 检查用户名是否已存在
				try {
					const userList = this.getUserList();
					const trimmedUsername = this.username.trim();
					const existingUser = userList.find(user => user.username === trimmedUsername);
					if (existingUser) {
						uni.showToast({ title: '该用户名已被注册，请换一个', icon: 'none' });
						return;
					}

					// 6. 保存注册数据到本地存储
					const newUser = {
						username: trimmedUsername,
						password: this.password.trim(), // 实际应用中应该加密存储
						nickname: this.nickname.trim(),
						registerTime: new Date().toISOString()
					};
					userList.push(newUser);
					uni.setStorageSync('user_registration_list', JSON.stringify(userList));

					// 注册成功
					uni.showToast({ title: '注册成功！', icon: 'success' });
					// 返回登录页
					setTimeout(() => {
						uni.navigateBack({ delta: 1 });
					}, 1500);
				} catch (error) {
					console.error('保存注册数据失败:', error);
					uni.showToast({ title: '注册失败，请重试', icon: 'none' });
				}
			},
			
			// 获取用户列表
			getUserList() {
				try {
					const userListStr = uni.getStorageSync('user_registration_list');
					if (userListStr) {
						return JSON.parse(userListStr);
					}
					return [];
				} catch (error) {
					console.error('读取用户列表失败:', error);
					return [];
				}
			},
			// 返回登录页面
			navigateToLogin() {
				uni.navigateBack({ delta: 1 });
			},
			// 切换协议同意状态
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

	page {
		background: linear-gradient(180deg, $bg-gradient-start 0%, $bg-gradient-mid 40%, $bg-gradient-end 100%);
		font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
	}

	.container {
		min-height: 100vh;
		background: linear-gradient(180deg, $bg-gradient-start 0%, $bg-gradient-mid 40%, $bg-gradient-end 100%);
		position: relative;
		display: flex;
		flex-direction: column;
	}

	/* 顶部头部 - 设计升级 */
	.register-header {
		position: relative;
		width: 100%;
		height: 420rpx; /* 加高高度，用于悬浮重叠效果 */
		background: linear-gradient(135deg, rgba(255, 149, 0, 0.15) 0%, rgba(255, 214, 10, 0.1) 100%);
		/* 更有张力的底部曲线 */
		border-radius: 0 0 100% 30% / 0 0 40rpx 40rpx;
		overflow: hidden;

		.header-bg {
			position: absolute;
			width: 120%;
			height: 100%;
			left: -10%;
			opacity: 0.1;
			/* 添加混合模式让背景图更融合 */
			mix-blend-mode: overlay;
		}

		.header-title {
			position: relative;
			padding-top: 120rpx;
			padding-left: 60rpx;
			z-index: 10;

			.main-title {
				font-size: 56rpx;
				color: #ffa600;
				font-weight: 800;
				letter-spacing: 2rpx;
				display: block;
				margin-bottom: 12rpx;
			}

			.sub-title-wrapper {
				display: flex;
				align-items: center;
				
				.sub-title {
					font-size: 28rpx;
					color: #ffa807;
					letter-spacing: 1rpx;
				}
				.sub-icon {
					font-size: 32rpx;
					margin-left: 10rpx;
				}
			}
		}
	}

	/* 注册表单 - 悬浮卡片风格 */
	.register-form {
		position: relative;
		margin-top: -100rpx; /* 负边距实现悬浮覆盖 */
		padding: 0 40rpx;
		z-index: 20;

		.form-item {
			background-color: #fff;
			border-radius: 24rpx;
			padding: 30rpx 36rpx;
			margin-bottom: 30rpx;
			box-shadow: 0 10rpx 40rpx rgba(0,0,0,0.04);
			border: 2rpx solid transparent;
			transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
			
			/* 输入框激活时的动效 */
			&:focus-within {
				border-color: rgba($secondary-gold, 0.3);
				transform: translateY(-4rpx);
				box-shadow: 0 20rpx 50rpx rgba(255, 149, 0, 0.1);
			}

			.item-header {
				margin-bottom: 18rpx;
				display: flex;
				justify-content: space-between;
				align-items: center;
			}

			.item-label {
				font-size: 26rpx;
				color: $text-main;
				font-weight: 600;
				position: relative;
				padding-left: 16rpx;
				
				/* 标题前的橙色小竖条 */
				&::before {
					content: '';
					position: absolute;
					left: 0;
					top: 50%;
					transform: translateY(-50%);
					width: 6rpx;
					height: 24rpx;
					background-color: $secondary-gold;
					border-radius: 4rpx;
				}
			}

			.item-input {
				width: 100%;
				height: 60rpx;
				font-size: 30rpx;
				color: $text-main;
				font-weight: 500;
			}

			.input-placeholder {
				color: #C0C4CC;
				font-size: 26rpx;
				font-weight: 400;
			}

			/* 密码提示 */
			.password-tip {
				margin-top: 20rpx;
				padding-top: 15rpx;
				border-top: 1rpx solid #f0f0f0;
				
				.tip-text {
					font-size: 22rpx;
					display: flex;
					align-items: center;
					
					&.success { color: #52C41A; }
					&.warning { color: #FAAD14; }
					&.error { color: #FF4D4F; }
				}
			}
		}

		/* 协议同意区域 */
		.register-article {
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

		/* 注册按钮 */
		.register-btn {
			width: 100%;
			height: 100rpx;
			display: flex;
			align-items: center;
			justify-content: center;
			background: linear-gradient(135deg, $secondary-gold 0%, $primary-gold 100%);
			color: #fff;
			font-size: 34rpx;
			font-weight: 600;
			border-radius: 50rpx;
			border: none;
			margin-top: 50rpx;
			box-shadow: 0 16rpx 32rpx rgba(255, 149, 0, 0.3);
			transition: all 0.2s;

			/* 点击反馈 */
			&:active {
				transform: scale(0.98);
				box-shadow: 0 8rpx 16rpx rgba(255, 149, 0, 0.2);
			}
			
			.btn-icon {
				margin-left: 12rpx;
				font-size: 30rpx;
				margin-top: -4rpx;
			}
		}

		/* 登录链接 */
		.login-link {
			text-align: center;
			margin-top: 40rpx;
			padding-bottom: 20rpx;

			.link-text {
				font-size: 26rpx;
				color: $text-sub;
				
				.highlight {
					color: $secondary-gold;
					font-weight: 600;
					margin-left: 8rpx;
					text-decoration: underline;
					text-underline-offset: 4rpx;
				}
			}
		}
	}

	/* 表单下方备案号 */
	.footer-info {
		margin-top: 40rpx;
		padding: 20rpx 0 40rpx;
		text-align: center;
		width: 100%;
		
		.copyright { 
			font-size: 22rpx; 
			color: #C0C4CC; 
			letter-spacing: 2rpx;
			opacity: 0.8;
		}
	}
</style>