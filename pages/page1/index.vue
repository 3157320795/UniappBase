<template>
	<view class="content">
		<!-- 1. 沉浸背景 -->
		<view class="bg-layer">
			<view class="bg-gradient"></view>
			<!-- 装饰光斑 -->
			<view class="blob blob-1"></view>
			<view class="blob blob-2"></view>
			<view class="blob blob-3"></view>
			<view class="mesh-grid"></view>
		</view>
		<view class="text-area">
			<text class="title">{{title}}</text>
		</view>
	</view>
</template>

<script>
	export default {
		data() {
			return {
				title: '页面一'
			}
		},
	onLoad() {
		// 需要注意的点1.页面加载时检查登录状态
		this.checkLoginStatus();
	},
	onShow() {
		// 需要注意的点2.页面显示时也检查登录状态（从其他页面返回时）
		this.checkLoginStatus();
	},
	methods: {
		// 需要注意的点3.检查登录状态
		checkLoginStatus() {
			try {
				const loginStatus = uni.getStorageSync('isLogin');
				console.log('[page1] 检查登录状态:', loginStatus);
				// 如果未登录，跳转到登录页面
				if (!loginStatus) {
					console.log('[page1] 未登录，跳转到登录页面');
					uni.redirectTo({
						url: '/pages/base/login/login',
						fail: (err) => {
							console.error('跳转登录页面失败:', err);
							// 如果 redirectTo 失败，尝试使用 navigateTo
							uni.navigateTo({
								url: '/pages/base/login/login'
							});
						}
					});
					return false;
				}
				console.log('[page1] 已登录，继续访问');
				return true;
			} catch (error) {
				console.error('检查登录状态失败:', error);
				// 出错时也跳转到登录页面
				uni.redirectTo({
					url: '/pages/base/login/login'
				});
				return false;
			}
		}
	}
	}
</script>

<style>
	.content {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
	}

	.logo {
		height: 200rpx;
		width: 200rpx;
		margin-top: 200rpx;
		margin-left: auto;
		margin-right: auto;
		margin-bottom: 50rpx;
	}

	.text-area {
		display: flex;
		justify-content: center;
	}

	.title {
		margin-top: 200rpx;
		font-size: 36rpx;
		color: #8f8f94;
	}

	/* Background */
	.bg-layer {
		position: fixed;
		top: 0;
		left: 0;
		width: 100%;
		height: 100%;
		z-index: -1;
		pointer-events: none;

		.bg-gradient {
			position: absolute;
			width: 100%;
			height: 100%;
			background: linear-gradient(180deg, #FFF9F0 0%, #FFF5E1 40%, #F2F2F7 100%);
		}

		.blob {
			position: absolute;
			border-radius: 50%;
			filter: blur(80rpx);
			opacity: 0.4;
		}

		.blob-1 {
			top: -10%;
			right: -20%;
			width: 600rpx;
			height: 600rpx;
			background: rgba(255, 214, 10, 0.3);
		}

		.blob-2 {
			top: 40%;
			left: -20%;
			width: 500rpx;
			height: 500rpx;
			background: rgba(255, 149, 0, 0.2);
		}

		.blob-3 {
			bottom: 10%;
			right: 10%;
			width: 400rpx;
			height: 400rpx;
			background: rgba(255, 255, 255, 0.6);
		}

		.mesh-grid {
			position: absolute;
			width: 100%;
			height: 100%;
			background-image: radial-gradient(rgba(255, 149, 0, 0.03) 1px, transparent 1px);
			background-size: 40rpx 40rpx;
		}
	}
</style>