<template>
    <view class="page-container">
        <scroll-view scroll-y class="main-scroll" :show-scrollbar="false">
            <view class="content-wrapper">
                
                <!-- 1. Header Section -->
                <view class="header-section">
                    <text class="header-big">Mine</text>
                    <view class="header-meta">
                        <text class="meta-sub">Mine & Service · 个人中心</text>
                    </view>
                </view>

                <view class="divider-heavy"></view>

                <!-- 2. User Profile Card -->
                <view class="user-section">
                    <view class="user-card">
                        
                        <view class="user-info">
                            <text class="user-role">MEMBER</text>
                            <text class="user-name">花花富贵</text>
                        </view>
                        <view class="user-status">
                            <view class="status-dot"></view>
                            <text>ACTIVE</text>
                        </view>
                    </view>
                </view>

                <view class="divider-line"></view>

                <!-- 3. Menu List -->
                <view class="menu-section">
                    <view class="section-header">
                        <text class="section-idx">01</text>
                        <text class="section-title">GENERAL · 服务</text>
                    </view>

                    <view class="menu-list">
                        <!-- Privacy Policy -->
                        <view class="menu-row" @click="goToPrivacy">
                            <view class="icon-box green">
                                <uni-icons type="locked-filled" size="18" color="#2E7D32"></uni-icons>
                            </view>
                            <view class="row-content">
                                <text class="row-title">隐私协议</text>
                                <text class="row-sub">PRIVACY POLICY</text>
                            </view>
                            <uni-icons type="arrowright" size="16" color="#111"></uni-icons>
                        </view>

                        <!-- User Agreement -->
                        <view class="menu-row" @click="goToAgreement">
                            <view class="icon-box blue">
                                <uni-icons type="paperplane-filled" size="18" color="#1565C0"></uni-icons>
                            </view>
                            <view class="row-content">
                                <text class="row-title">用户协议</text>
                                <text class="row-sub">USER AGREEMENT</text>
                            </view>
                            <uni-icons type="arrowright" size="16" color="#111"></uni-icons>
                        </view>

                        <!-- Feedback -->
                        <view class="menu-row" @click="copyFeedback">
                            <view class="icon-box orange">
                                <uni-icons type="chatbubble-filled" size="18" color="#E65100"></uni-icons>
                            </view>
                            <view class="row-content">
                                <text class="row-title">用户反馈</text>
                                <text class="row-sub">FEEDBACK</text>
                            </view>
                            <view class="feedback-badge">
                                <text>QQ群: 103384911</text>
                            </view>
                        </view>
                    </view>
                </view>
            </view>
        </scroll-view>
    </view>
</template>

<script>
import androidBridge from '@/utils/androidBridge';

export default {
    data() {
        return {
            agreementUrl: "",
            privacyUrl: ""
        }
    },
    onLoad() {
        
    },
    methods: {
        //获取用户地址
        getUserAgreementUrl() {
            // 确保AndroidBridge已准备好
            if (androidBridge.isReady || androidBridge.isAndroid) {
                this.agreementUrl = androidBridge.getUserAgreementUrl();
                return true;
            } else {
                return false;
            }
        },
        
        //获取隐私地址
        getPrivacyPolicyUrl() {
            if (androidBridge.isReady || androidBridge.isAndroid) {
                this.privacyUrl = androidBridge.getPrivacyPolicyUrl();
                return true;
            } else {
                return false;
            }
        },
        
        // 跳转到隐私协议
        goToPrivacy() {
            var data = this.getPrivacyPolicyUrl();
            if (data) {
                if (this.privacyUrl != "" && this.privacyUrl != null && this.privacyUrl.startsWith("http")) {
                    uni.navigateTo({
                        url: `/pages/profile/agreement?type=privacy&url=${encodeURIComponent(this.privacyUrl)}`
                    });
                } else {
                    uni.showToast({
                        title: '未配置隐私协议',
                        icon: 'none'
                    });
                }
            } else {
                // In non-android env, maybe show toast or just log
                uni.showToast({
                    title: 'Environment not supported',
                    icon: 'none'
                });
            }
        },
        
        // 跳转到用户协议
        goToAgreement() {
            var data = this.getUserAgreementUrl();
            if (data) {
                if (this.agreementUrl != "" && this.agreementUrl != null && this.agreementUrl.startsWith("http")) {
                    uni.navigateTo({
                        url: `/pages/profile/agreement?type=agreement&url=${encodeURIComponent(this.agreementUrl)}`
                    });
                } else {
                    uni.showToast({
                        title: '未配置用户协议',
                        icon: 'none'
                    });
                }
            } else {
                uni.showToast({
                    title: 'Environment not supported',
                    icon: 'none'
                });
            }
        },
        
        // 复制反馈号
        copyFeedback() {
            uni.setClipboardData({
                data: '103384911',
                success: () => {
                    uni.showToast({
                        title: 'Copied · 已复制',
                        icon: 'success'
                    });
                },
                fail: () => {
                    uni.showToast({
                        title: 'Failed · 失败',
                        icon: 'none'
                    });
                }
            });
        },
        goBack() {
            uni.navigateBack();
        }
    }
}
</script>

<style lang="scss" scoped>
/* --- Modern Editorial Design System --- */
$bg-color: #fafafa00;
$text-main: #111111;
$text-sub: #666666;
$border-color: #E5E5E5;

.page-container {
    height: 100vh;
	padding-top: 0;
    margin-top: 0;
	padding-bottom: 0;
    margin-bottom: 0;
    background-color: $bg-color;
    display: flex;
    flex-direction: column;
}

.main-scroll { flex: 1; height: 0; background-color: $bg-color; }
.content-wrapper { padding-bottom: 60rpx; }

/* 1. Header Section */
.header-section {
    padding: 40rpx 40rpx;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
}

.header-big {
    font-size: 100rpx;
    font-weight: 900;
    font-family: serif;
    color: $text-main;
    line-height: 0.9;
    letter-spacing: -4rpx;
    margin-bottom: 20rpx;
}

.header-meta {
    display: flex;
    flex-direction: column;
    gap: 4rpx;
}
.meta-title { font-size: 24rpx; font-weight: 700; color: $text-main; letter-spacing: 2rpx; }
.meta-sub { font-size: 24rpx; color: $text-sub; }

.divider-heavy { height: 12rpx; background-color: $text-main; margin-bottom: 40rpx; }
.divider-line { height: 1px; background-color: $border-color; margin: 0 40rpx; }

/* 2. User Card */
.user-section {
    padding: 40rpx;
}

.user-card {
    display: flex;
    align-items: center;
    gap: 30rpx;
    border: 1px solid $text-main;
    padding: 40rpx;
    background: #FFF;
}

.avatar-frame {
    width: 120rpx; height: 120rpx;
    border: 1px solid $border-color;
    padding: 6rpx; /* Double border effect */
}
.avatar-img {
    width: 100%; height: 100%;
    object-fit: cover;
    background: #F0F0F0;
    filter: grayscale(10%);
}

.user-info {
    flex: 1;
    display: flex; flex-direction: column; gap: 8rpx;
}
.user-role { font-size: 20rpx; color: $text-sub; letter-spacing: 2rpx; }
.user-name { font-size: 36rpx; font-weight: 700; color: $text-main; font-family: serif; }

.user-status {
    display: flex; align-items: center; gap: 8rpx;
    font-size: 20rpx; font-weight: 600; color: #2E7D32;
    border: 1px solid #2E7D32; padding: 4rpx 12rpx;
    border-radius: 100rpx;
}
.status-dot { width: 10rpx; height: 10rpx; background: #2E7D32; border-radius: 50%; }

/* 3. Menu Section */
.menu-section {
    padding: 40rpx;
}

.section-header {
    display: flex; align-items: center; gap: 16rpx;
    margin-bottom: 40rpx;
}
.section-idx { font-size: 20rpx; font-weight: 700; color: #FFF; background: #111; padding: 2rpx 8rpx; }
.section-title { font-size: 24rpx; font-weight: 700; letter-spacing: 2rpx; color: $text-main; }

.menu-list {
    display: flex; flex-direction: column;
    border-top: 1px solid $border-color;
}

.menu-row {
    display: flex; align-items: center; gap: 24rpx;
    padding: 30rpx 0;
    border-bottom: 1px solid $border-color;
    transition: background-color 0.2s;
}
.menu-row:active { background-color: #F9F9F9; }

.icon-box {
    width: 72rpx; height: 72rpx;
    display: flex; align-items: center; justify-content: center;
    border-radius: 8rpx;
}
.icon-box.green { background-color: #E8F5E9; }
.icon-box.blue { background-color: #E3F2FD; }
.icon-box.orange { background-color: #FFF3E0; }

.row-content {
    flex: 1;
    display: flex; flex-direction: column; gap: 4rpx;
}
.row-title { font-size: 26rpx; font-weight: 700; color: $text-main; letter-spacing: 1rpx; }
.row-sub { font-size: 22rpx; color: $text-sub; }

.feedback-badge {
    padding: 6rpx 16rpx;
    background: #F5F5F5;
    color: $text-main;
    font-size: 20rpx; font-weight: 600;
    border: 1px solid $border-color;
}

.footer-mark {
    text-align: center; padding: 60rpx 0;
    color: #CCC; font-size: 20rpx; letter-spacing: 6rpx;
}
</style>