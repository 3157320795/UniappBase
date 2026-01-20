<template>
	<view class="agreement-page">
		<!-- 背景装饰层 -->
		<view class="bg-layer-base"></view>
		<view class="bg-orb-top"></view>
		<view class="bg-orb-center"></view>

		<!-- 顶部标题与导航 -->
		<view class="header-section">
			<view class="header-left">
				<view class="back-btn" @click="goBack">
					<uni-icons type="left" size="28" color="#1D1D1F"></uni-icons>
				</view>
				<view class="title-group">
					<text class="page-title">{{ pageTitle }}</text>
				</view>
			</view>
		</view>

		<web-view :src="agreementUrl" @load="onWebViewLoad" @error="onWebViewError" class="web-view-container"></web-view>
		
		<!-- 加载提示 -->
		<view v-if="isLoading" class="loading-mask">
			<view class="loading-content">
				<text class="loading-text">正在加载...</text>
			</view>
		</view>
	</view>
</template>

<script>
export default {
	data() {
		return {
			agreementUrl: '', // 协议链接
			pageType: '', // 'privacy' | 'agreement'
			isLoading: false // 是否正在加载
		}
	},
	computed: {
		pageTitle() {
			return this.pageType === 'privacy' ? '隐私协议' : '用户协议';
		},
		pageSubtitle() {
			return this.pageType === 'privacy' ? '隐私保护 · 数据安全' : '使用条款 · 服务协议';
		}
	},
	onLoad(options) {
		// 根据点击的菜单项设置页面类型
		this.pageType = options.type || 'agreement';
		// 设置协议链接：必须传入有效的URL
		try {
			if (options && options.url && typeof options.url === 'string' && options.url.length > 0) {
				const decodedUrl = decodeURIComponent(options.url);
				if (decodedUrl && decodedUrl.startsWith("http")) {
					this.agreementUrl = decodedUrl;
					// 开始加载，显示加载提示
					this.isLoading = true;
				} else {
					this.handleUrlError();
				}
			} else {
				this.handleUrlError();
			}
		} catch (error) {
			console.error('[Agreement] URL解析错误:', error);
			this.handleUrlError();
		}
	},
	methods: {
		// 处理URL错误
		handleUrlError() {
			uni.showToast({
				title: '协议链接未配置',
				icon: 'none'
			});
			setTimeout(() => {
				uni.navigateBack();
			}, 1500);
		},
		// web-view 加载完成
		onWebViewLoad() {
			this.isLoading = false;
		},
		// web-view 加载错误
		onWebViewError() {
			this.isLoading = false;
			uni.showToast({
				title: '协议加载失败',
				icon: 'none'
			});
		},
		
		goBack() {
			uni.navigateBack();
		}
	}
}
</script>

<style lang="scss" scoped>
.agreement-page {
	width: 100%;
	height: 100vh;
	position: relative;
	overflow: visible;
}

/* --- 背景装饰系统 --- */
.bg-layer-base {
	position: fixed; 
	top: 0; 
	left: 0; 
	right: 0; 
	bottom: 0;
	background: linear-gradient(180deg, #FFF9F0 0%, #FFF5E1 40%, #F2F2F7 100%);
	z-index: 0;
	transform: translateZ(0);
	pointer-events: none;
}
.bg-orb-top {
	position: fixed; 
	top: -10%; 
	left: -10%;
	width: 600rpx; 
	height: 600rpx;
	background: rgba(255, 214, 10, 0.3);
	border-radius: 50%; 
	filter: blur(80rpx); 
	z-index: 0;
	pointer-events: none;
	transform: translateZ(0);
	opacity: 1;
}
.bg-orb-center {
	position: fixed; 
	bottom: 20%; 
	right: -20%;
	width: 500rpx; 
	height: 500rpx;
	background: rgba(255, 149, 0, 0.2);
	border-radius: 50%; 
	filter: blur(80rpx); 
	z-index: 0;
	pointer-events: none;
	transform: translateZ(0);
	opacity: 1;
}

/* --- 顶部标题与导航 --- */
.header-section {
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	z-index: 100;
	padding: 30rpx;
	background: rgba(255, 249, 240, 0.4);
	backdrop-filter: blur(20rpx);
	-webkit-backdrop-filter: blur(20rpx);
	border-bottom: 1px solid rgba(255, 255, 255, 0.3);
	pointer-events: none;
}
.header-section > * {
	pointer-events: auto;
}
.header-left {
	display: flex;
	justify-content: center;
	align-items: center;
	width: 100%;
	position: relative;
}
.back-btn {
	position: absolute;
	left: 0;
	width: 80rpx; 
	height: 80rpx; 
	border-radius: 50%;
	display: flex; 
	align-items: center; 
	justify-content: center;
	box-shadow: 0 4rpx 10rpx rgba(0, 0, 0, 0.05);
	will-change: transform;
	transform: translateZ(0);
}
.back-btn:active { 
	transform: translateZ(0) scale(0.9);
}
.title-group {
	display: flex;
	flex-direction: column;
	align-items: center;
	text-align: center;
}
.page-title {
	font-size: 36rpx;
	font-weight: 800;
	color: #1C1C1E;
	letter-spacing: -1rpx;
	text-align: center;
}
.page-subtitle {
	font-size: 28rpx;
	color: #8E8E93;
	margin-top: 4rpx;
}

.web-view-container {
	width: 100%;
	height: calc(100vh - var(--status-bar-height) - 110rpx);
	margin-top: calc(var(--status-bar-height) + 110rpx);
	box-sizing: border-box;
}

.loading-mask {
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	background-color: rgba(0, 0, 0, 0.3);
	display: flex;
	align-items: center;
	justify-content: center;
	z-index: 9999;
}

.loading-content {
	width: 200rpx;
	height: 200rpx;
	background: rgba(255, 255, 255, 0.9);
	backdrop-filter: blur(20rpx);
	border-radius: 24rpx;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	box-shadow: 0 8rpx 24rpx rgba(0, 0, 0, 0.1);
}

.loading-text {
	font-size: 28rpx;
	color: #1D1D1F;
	font-weight: 500;
}
</style>

