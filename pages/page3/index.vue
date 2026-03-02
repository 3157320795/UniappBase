<template>
	<view class="page">
		<!-- 页面内容区域，后续在此扩展 -->
	</view>
</template>

<script>
	export default {
		data() {
			return {}
		},
		onLoad() {
			this.checkLoginStatus();
		},
		onShow() {
			this.checkLoginStatus();
		},
		methods: {
			checkLoginStatus() {
				try {
					const loginStatus = uni.getStorageSync('isLogin');
					if (!loginStatus) {
						uni.redirectTo({
							url: '/pages/base/login/login',
							fail: () => {
								uni.navigateTo({ url: '/pages/base/login/login' });
							}
						});
						return false;
					}
					return true;
				} catch (error) {
					uni.redirectTo({ url: '/pages/base/login/login' });
					return false;
				}
			}
		}
	}
</script>

<style scoped>
	.page {
		min-height: 100vh;
	}
</style>
