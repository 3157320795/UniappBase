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

		},
		methods: {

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
	position: fixed; top: 0; left: 0; width: 100%; height: 100%; z-index: -1; pointer-events: none;
	.bg-gradient {
	  position: absolute; width: 100%; height: 100%;
	  background: linear-gradient(180deg, #FFF9F0 0%, #FFF5E1 40%, #F2F2F7 100%);
	}
	.blob { position: absolute; border-radius: 50%; filter: blur(80rpx); opacity: 0.4; }
	.blob-1 { top: -10%; right: -20%; width: 600rpx; height: 600rpx; background: rgba(255, 214, 10, 0.3); }
	.blob-2 { top: 40%; left: -20%; width: 500rpx; height: 500rpx; background: rgba(255, 149, 0, 0.2); }
	.blob-3 { bottom: 10%; right: 10%; width: 400rpx; height: 400rpx; background: rgba(255, 255, 255, 0.6); }
	.mesh-grid {
	  position: absolute; width: 100%; height: 100%;
	  background-image: radial-gradient(rgba(255,149,0,0.03) 1px, transparent 1px);
	  background-size: 40rpx 40rpx;
	}
  }
  
</style>
