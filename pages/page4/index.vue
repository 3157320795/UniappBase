<template>
	<view class="container">
		<view class="user-header">
			<image class="header-bg" src="/static/sheepfold/bg-header.png" mode="scaleToFill"></image>
		</view>

		<view class="content-wrapper">
			<view class="user-card">
				<!-- 页面标题 -->
				<view class="page-title-section">
					<text class="title-text">Demo</text>
				</view>
				<view class="user-info">
					<!-- 头像区域 -->
					<view class="avatar-wrap" @click="handleSelectAndCropAvatar">
						<image 
							class="avatar-img" 
							:src="avatarUrl || '/static/page1/female-default.png'"
							mode="aspectFill"
						></image>
						 
					</view>
					
					<view class="info-content">
						<view class="name-wrap">
							<text class="nickname">{{ userInfo.nickname || '未知用户' }}</text>
							<view class="edit-name-icon" @click="showEditNameDialog">
								<uni-icons type="compose" size="16" color="#FF9500"></uni-icons>
							</view>
						</view>
					</view>
				</view>
			</view>

			<view class="function-list">
			<view class="function-group">
				<view class="group-title-wrap">
					<view class="title-dot"></view>
					<text class="group-title">系统服务</text>
				</view>
				<view class="group-content">
					<view class="function-item" v-for="(item, index) in jobManage" :key="index"
						@click="navigateToxieyi(index)">
						<view class="item-icon-wrap" :class="'icon-bg-' + index">
							<uni-icons :type="item.icon" size="24" color="#FF9500"></uni-icons>
						</view>
						<view class="item-text-info">
							<text class="item-name">{{ item.name }}</text>
							<text class="item-desc-mini">{{ item.desc }}</text>
						</view>
						<view class="item-arrow">
							<uni-icons type="right" size="16" color="#8E8E93"></uni-icons>
						</view>
					</view>
				</view>
			</view>
			
			<view class="function-group account-group">
				<view class="group-title-wrap">
					<view class="title-dot"></view>
					<text class="group-title">账号管理</text>
				</view>
				<view class="group-content">
					<view class="function-item" @click="showChangePasswordDialog">
						<view class="item-icon-wrap icon-bg-password">
							<uni-icons type="locked" size="24" color="#FF9500"></uni-icons>
						</view>
						<view class="item-text-info">
							<text class="item-name">修改密码</text>
							<text class="item-desc-mini">更改登录密码</text>
						</view>
						<view class="item-arrow">
							<uni-icons type="right" size="16" color="#8E8E93"></uni-icons>
						</view>
					</view>
					<view class="function-item" @click="handleLogout">
						<view class="item-icon-wrap icon-bg-logout">
							<uni-icons type="upload" size="24" color="#FF9500"></uni-icons>
						</view>
						<view class="item-text-info">
							<text class="item-name">退出登录</text>
							<text class="item-desc-mini">退出当前账号</text>
						</view>
						<view class="item-arrow">
							<uni-icons type="right" size="16" color="#8E8E93"></uni-icons>
						</view>
					</view>
					<view class="function-item function-item-danger" @click="handleDeleteAccount">
						<view class="item-icon-wrap icon-bg-delete">
							<uni-icons type="trash" size="24" color="#FF3B30"></uni-icons>
						</view>
						<view class="item-text-info">
							<text class="item-name">注销账号</text>
							<text class="item-desc-mini">永久删除账号，不可恢复</text>
						</view>
						<view class="item-arrow">
							<uni-icons type="right" size="16" color="#8E8E93"></uni-icons>
						</view>
					</view>
				</view>
			</view>
		</view>
		</view>

		<view class="footer-info">
			<text v-if="websiteRegistrationNumber" class="copyright">{{ websiteRegistrationNumber }}</text>
			<text v-if="appVersion" class="version">版本号：{{ appVersion }}</text>
		</view>
		
		<view class="footer-spacer"></view>

		<!-- 原生修改用户名弹窗（不使用uni组件） -->
		<view v-if="isShowEditDialog" class="modal-mask" @click="closeEditNameDialog">
			<view class="edit-name-popup" @click.stop>
				<view class="popup-title">修改昵称</view>
				<view class="input-wrap">
					<input 
						class="name-input" 
						v-model="newNickname" 
						type="text" 
						placeholder="请输入新的昵称"
						maxlength="10"
					/>
				</view>
				<view class="btn-group">
					<view class="cancel-btn" @click="closeEditNameDialog">取消</view>
					<view class="confirm-btn" @click="confirmEditName">确认</view>
				</view>
			</view>
		</view>
		
		<!-- 修改密码弹窗 -->
		<view v-if="isShowPasswordDialog" class="modal-mask" @click="closeChangePasswordDialog">
			<view class="change-password-popup" @click.stop>
				<view class="popup-title">修改密码</view>
				<view class="input-wrap">
					<view class="input-label">旧密码</view>
					<input 
						class="password-input" 
						v-model="passwordForm.oldPassword" 
						type="password" 
						placeholder="请输入旧密码"
					/>
				</view>
				<view class="input-wrap">
					<view class="input-label">新密码</view>
					<input 
						class="password-input" 
						v-model="passwordForm.newPassword" 
						type="password" 
						placeholder="请输入新密码（至少6位）"
					/>
				</view>
				<view class="input-wrap">
					<view class="input-label">确认新密码</view>
					<input 
						class="password-input" 
						v-model="passwordForm.confirmPassword" 
						type="password" 
						placeholder="请再次输入新密码"
					/>
				</view>
				<view class="btn-group">
					<view class="cancel-btn" @click="closeChangePasswordDialog">取消</view>
					<view class="confirm-btn" @click="confirmChangePassword">确定</view>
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
				name: "发财黄金",
				agreementUrl: "",
				privacyUrl: "",
				appVersion: "", // 应用版本号
				websiteRegistrationNumber: '',
				isLogin: true,
				userInfo: {
					avatar: "/static/page1/male-default.png",
					nickname: "未知用户", // 默认用户名称（可修改）
					position: ""
				},
				avatarUrl: '', // 当前展示的头像（本地/默认/新选择）
				jobManage: [{
						name: '用户协议',
						icon: "paperplane",
						desc: " "
					},
					{
						name: '隐私协议',
						icon: "paperplane",
						desc: " "
					},
					{
						name: '联系客服',
						icon: "chatbubble",
						desc: " "
					}
				],
				newNickname: "", // 存储新输入的用户名
				isShowEditDialog: false, // 控制原生弹窗显示/隐藏
				isShowPasswordDialog: false, // 控制修改密码弹窗显示/隐藏
				passwordForm: {
					oldPassword: '', // 旧密码
					newPassword: '', // 新密码
					confirmPassword: '' // 确认新密码
				}
			}
		},
		onShow() {
			// 页面显示时从本地存储加载用户名和头像
			this.loadUserNickname();
			this.loadLocalAvatar();
			// 获取应用版本号
			this.getAppVersion();
			// 获取备案号
			this.loadWebsiteRegistrationNumber();
		},
		methods: {
			// 从本地存储加载用户名
			loadUserNickname() {
				try {
					const savedNickname = uni.getStorageSync('userNickname');
					if (savedNickname) {
						this.userInfo.nickname = savedNickname;
					} else {
						// 如果没有保存的用户名，使用默认值
						this.userInfo.nickname = "未知用户";
					}
				} catch (error) {
					console.error('加载用户名失败:', error);
					this.userInfo.nickname = "未知用户";
				}
			},
			// 保存用户名到本地存储
			saveUserNickname(nickname) {
				try {
					uni.setStorageSync('userNickname', nickname);
				} catch (error) {
					console.error('保存用户名失败:', error);
				}
			},
			toLogin() {
				// 模拟登录
				this.isLogin = true;
				this.loadUserNickname();
				uni.showToast({ title: '登录成功~', icon: 'none' });
			},
			// 退出登录
			handleLogout() {
				uni.showModal({
					title: '提示',
					content: '确定要退出登录吗？',
					confirmColor: '#FF9500',
					success: (res) => {
						if (res.confirm) {
							try {
								// 清除登录状态
								uni.removeStorageSync('isLogin');
								uni.removeStorageSync('username');
								uni.removeStorageSync('userNickname');
								// 注意：不清除头像，保留用户设置
								
								uni.showToast({ 
									title: '已退出登录', 
									icon: 'success',
									duration: 1500
								});
								
								// 延迟后刷新主页面
								setTimeout(() => {
									uni.reLaunch({
										url: '/pages/page1/index',
										success: () => {
											console.log('退出登录，已跳转到主页面');
										},
										fail: (err) => {
											console.error('跳转失败:', err);
											uni.redirectTo({ url: '/pages/page1/index' });
										}
									});
								}, 1500);
							} catch (error) {
								console.error('退出登录失败:', error);
								uni.showToast({ title: '退出失败，请重试', icon: 'none' });
							}
						}
					}
				});
			},
			// 注销账号
			handleDeleteAccount() {
				uni.showModal({
					title: '警告',
					content: '注销账号将永久删除您的账户信息，此操作不可恢复！确定要注销吗？',
					confirmColor: '#FF0000',
					confirmText: '确定注销',
					cancelText: '取消',
					success: (res) => {
						if (res.confirm) {
							try {
								const currentUsername = uni.getStorageSync('username');
								if (!currentUsername) {
									uni.showToast({ title: '未找到用户信息', icon: 'none' });
									return;
								}
								
								// 从注册信息表中删除用户
								const userListStr = uni.getStorageSync('user_registration_list');
								if (userListStr) {
									const userList = JSON.parse(userListStr);
									const filteredList = userList.filter(u => u.username !== currentUsername);
									uni.setStorageSync('user_registration_list', JSON.stringify(filteredList));
								}
								
								// 清除所有登录相关的本地存储
								uni.removeStorageSync('isLogin');
								uni.removeStorageSync('username');
								uni.removeStorageSync('userNickname');
								uni.removeStorageSync('user_avatar_base64'); // 注销账号时清除头像
								
								uni.showToast({ 
									title: '账号已注销', 
									icon: 'success',
									duration: 1500
								});
								
								// 延迟后刷新主页面
								setTimeout(() => {
									uni.reLaunch({
										url: '/pages/page1/index',
										success: () => {
											console.log('账号已注销，已跳转到主页面');
										},
										fail: (err) => {
											console.error('跳转失败:', err);
											uni.redirectTo({ url: '/pages/page1/index' });
										}
									});
								}, 1500);
							} catch (error) {
								console.error('注销账号失败:', error);
								uni.showToast({ title: '注销失败，请重试', icon: 'none' });
							}
						}
					}
				});
			},
			getUserAgreementUrl() {
				if (androidBridge.isReady || androidBridge.isAndroid) {
					this.agreementUrl = androidBridge.getUserAgreementUrl();
					return true;
				} else {
					return false;
				}
			},
			getPrivacyPolicyUrl() {
				if (androidBridge.isReady || androidBridge.isAndroid) {
					this.privacyUrl = androidBridge.getPrivacyPolicyUrl();
					return true;
				} else {
					return false;
				}
			},
			navigateToxieyi(index) {
				if (index == 0) {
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
				} else if (index == 1) {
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
						uni.showToast({
							title: 'Environment not supported',
							icon: 'none'
						});
					}
				} else if (index == 2) {
					uni.setClipboardData({
						data: '103384911',
						success: () => uni.showToast({ title: '群号已复制，请前往QQ', icon: 'none' })
					});
				}
			},
			/**
			 * 获取应用版本号（兼容同步/异步桥接实现）
			 */
			async getAppVersion() {
				try {
					const version = await Promise.resolve(
						typeof androidBridge.getAppVersion === 'function'
							? androidBridge.getAppVersion()
							: ''
					);
					this.appVersion = typeof version === 'string' && version ? version : '1.0.0';
				} catch (error) {
					console.error('获取应用版本号失败:', error);
					this.appVersion = '1.0.0';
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
			},
			
			// 打开修改用户名弹窗
			showEditNameDialog() {
				// 先将当前用户名赋值到输入框
				this.newNickname = this.userInfo.nickname || '';
				// 显示原生弹窗
				this.isShowEditDialog = true;
			},
			// 关闭修改用户名弹窗
			closeEditNameDialog() {
				// 隐藏弹窗
				this.isShowEditDialog = false;
				// 清空输入框
				this.newNickname = "";
			},
			// 确认修改用户名
			confirmEditName() {
				// 验证输入
				if (!this.newNickname.trim()) {
					uni.showToast({ title: '昵称不能为空哦~', icon: 'none' });
					return;
				}
				if (this.newNickname.length > 10) {
					uni.showToast({ title: '昵称不能超过10个字哦', icon: 'none' });
					return;
				}
				// 更新用户名
				const trimmedNickname = this.newNickname.trim();
				this.userInfo.nickname = trimmedNickname;
				
				// 保存到本地存储（用于页面显示）
				this.saveUserNickname(trimmedNickname);
				
				// 更新注册信息表中的昵称
				try {
					const currentUsername = uni.getStorageSync('username');
					if (currentUsername) {
						const userListStr = uni.getStorageSync('user_registration_list');
						if (userListStr) {
							const userList = JSON.parse(userListStr);
							const userIndex = userList.findIndex(u => u.username === currentUsername);
							if (userIndex !== -1) {
								// 更新对应用户的昵称
								userList[userIndex].nickname = trimmedNickname;
								// 保存回本地存储
								uni.setStorageSync('user_registration_list', JSON.stringify(userList));
							}
						}
					}
				} catch (error) {
					console.error('更新注册信息表失败:', error);
					// 即使更新注册表失败，也继续保存昵称到本地
				}
				
				// 关闭弹窗
				this.closeEditNameDialog();
				// 提示成功
				uni.showToast({ title: '昵称修改成功啦~', icon: 'success' });
			},
			
			/**
			 * 从本地缓存读取头像
			 * 优先从注册信息表中读取，如果没有则从 user_avatar_base64 读取（向后兼容）
			 */
			loadLocalAvatar() {
				try {
					// 优先从注册信息表中读取头像
					const currentUsername = uni.getStorageSync('username');
					if (currentUsername) {
						const userListStr = uni.getStorageSync('user_registration_list');
						if (userListStr) {
							const userList = JSON.parse(userListStr);
							const user = userList.find(u => u.username === currentUsername);
							 
					 
							if (user && user.avatar) {
								// 如果用户数据中有头像，使用它
								this.avatarUrl = `data:image/jpeg;base64,${user.avatar}`;
								return;
							}else{
								this.avatarUrl =''
							}
						}
					}
					
					// // 如果没有从注册信息表中找到，尝试从旧的存储方式读取（向后兼容）
					// const savedAvatar = uni.getStorageSync('user_avatar_base64');
					// if (savedAvatar) {
					// 	// 拼接Base64前缀，用于image标签展示
					// 	this.avatarUrl = `data:image/jpeg;base64,${savedAvatar}`;
					// 	// 如果找到了旧的头像，同步到注册信息表中
					// 	this.syncAvatarToUserData(savedAvatar);
					// } else {
					// 	this.avatarUrl = '';
					// }
				} catch (error) {
					console.error('读取本地头像失败：', error);
					this.avatarUrl = '';
				}
			},

			/**
			 * 保存头像到本地缓存
			 * @param {String} base64Data 不带前缀的Base64数据
			 */
			saveAvatarToLocal(base64Data) {
				try {
					// 保存到本地（永久存储，除非手动清除）- 向后兼容
					uni.setStorageSync('user_avatar_base64', base64Data);
					// 同时更新到注册信息表中
					this.updateAvatarToUserData(base64Data);
				} catch (error) {
					console.error('保存本地头像失败：', error);
					uni.showToast({ title: '保存头像失败，请重试', icon: 'none' });
				}
			},
			
			/**
			 * 更新注册信息表中的头像字段
			 * @param {String} base64Data 不带前缀的Base64数据
			 */
			updateAvatarToUserData(base64Data) {
				try {
					const currentUsername = uni.getStorageSync('username');
					if (!currentUsername) {
						console.warn('未找到当前用户名，无法更新头像到用户数据');
						return;
					}
					
					const userListStr = uni.getStorageSync('user_registration_list');
					if (userListStr) {
						const userList = JSON.parse(userListStr);
						const userIndex = userList.findIndex(u => u.username === currentUsername);
						if (userIndex !== -1) {
							// 更新对应用户的头像字段
							userList[userIndex].avatar = base64Data;
							// 保存回本地存储
							uni.setStorageSync('user_registration_list', JSON.stringify(userList));
							console.log('头像已更新到用户数据');
						} else {
							console.warn('未找到对应用户，无法更新头像');
						}
					}
				} catch (error) {
					console.error('更新用户数据头像失败:', error);
					// 不显示错误提示，避免影响用户体验
				}
			},
			
			/**
			 * 将旧的头像数据同步到注册信息表中（向后兼容）
			 * @param {String} base64Data 不带前缀的Base64数据
			 */
			syncAvatarToUserData(base64Data) {
				try {
					const currentUsername = uni.getStorageSync('username');
					if (!currentUsername) {
						return;
					}
					
					const userListStr = uni.getStorageSync('user_registration_list');
					if (userListStr) {
						const userList = JSON.parse(userListStr);
						const userIndex = userList.findIndex(u => u.username === currentUsername);
						if (userIndex !== -1 && !userList[userIndex].avatar) {
							// 如果用户数据中没有头像，但旧存储中有，则同步过去
							userList[userIndex].avatar = base64Data;
							uni.setStorageSync('user_registration_list', JSON.stringify(userList));
							console.log('头像已同步到用户数据');
						}
					}
				} catch (error) {
					console.error('同步头像到用户数据失败:', error);
				}
			},

			/**
			 * 触发Android选择并裁剪头像
			 */
			handleSelectAndCropAvatar() {
				androidBridge.selectAndCropAvatar((result) => {
					if (result.success) {
						const base64Data = result.data.base64;
						if (base64Data) {
							// 1. 展示新选择的头像
							this.avatarUrl = `data:image/jpeg;base64,${base64Data}`;
							// 2. 保存到本地缓存
							this.saveAvatarToLocal(base64Data);
							uni.showToast({ title: '头像设置成功', icon: 'success' });
						} else {
							uni.showToast({ title: '未获取到头像数据，请重新选择', icon: 'none' });
						}
					} else {
						// 失败提示
						uni.showToast({ title: result.msg || '选择头像失败', icon: 'none' });
					}
				});
			},
			
			/**
			 * 显示修改密码弹窗
			 */
			showChangePasswordDialog() {
				// 重置表单
				this.passwordForm = {
					oldPassword: '',
					newPassword: '',
					confirmPassword: ''
				};
				this.isShowPasswordDialog = true;
			},
			
			/**
			 * 关闭修改密码弹窗
			 */
			closeChangePasswordDialog() {
				this.isShowPasswordDialog = false;
				// 清空表单
				this.passwordForm = {
					oldPassword: '',
					newPassword: '',
					confirmPassword: ''
				};
			},
			
			/**
			 * 确认修改密码
			 */
			confirmChangePassword() {
				// 验证输入
				if (!this.passwordForm.oldPassword.trim()) {
					uni.showToast({ title: '请输入旧密码', icon: 'none' });
					return;
				}
				
				if (!this.passwordForm.newPassword.trim()) {
					uni.showToast({ title: '请输入新密码', icon: 'none' });
					return;
				}
				
				if (this.passwordForm.newPassword.length < 6) {
					uni.showToast({ title: '新密码至少需要6位', icon: 'none' });
					return;
				}
				
				if (this.passwordForm.newPassword !== this.passwordForm.confirmPassword) {
					uni.showToast({ title: '两次输入的新密码不一致', icon: 'none' });
					return;
				}
				
				// 验证旧密码是否正确
				try {
					const currentUsername = uni.getStorageSync('username');
					if (!currentUsername) {
						uni.showToast({ title: '未找到用户信息', icon: 'none' });
						return;
					}
					
					const userListStr = uni.getStorageSync('user_registration_list');
					if (!userListStr) {
						uni.showToast({ title: '未找到注册用户数据', icon: 'none' });
						return;
					}
					
					const userList = JSON.parse(userListStr);
					const user = userList.find(u => u.username === currentUsername);
					
					if (!user) {
						uni.showToast({ title: '未找到对应用户', icon: 'none' });
						return;
					}
					
					// 验证旧密码
					if (user.password !== this.passwordForm.oldPassword.trim()) {
						uni.showToast({ title: '旧密码错误，请重新输入', icon: 'none' });
						return;
					}
					
					// 检查新密码是否与旧密码相同
					if (user.password === this.passwordForm.newPassword.trim()) {
						uni.showToast({ title: '新密码不能与旧密码相同', icon: 'none' });
						return;
					}
					
					// 更新密码
					user.password = this.passwordForm.newPassword.trim();
					uni.setStorageSync('user_registration_list', JSON.stringify(userList));
					
					// 关闭弹窗
					this.closeChangePasswordDialog();
					
					// 提示成功
					uni.showToast({ title: '密码修改成功', icon: 'success' });
				} catch (error) {
					console.error('修改密码失败:', error);
					uni.showToast({ title: '修改密码失败，请重试', icon: 'none' });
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
	}

	.container {
		min-height: 100vh;
		background: linear-gradient(180deg, $bg-gradient-start 0%, $bg-gradient-mid 40%, $bg-gradient-end 100%);
		padding: 0;
		box-sizing: border-box;
		overflow-x: hidden;
		width: 100%;
	}

	.user-header {
		position: relative;
		width: 100%;
		height: 200rpx;
		background: linear-gradient(135deg, rgba(255, 149, 0, 0.15) 0%, rgba(255, 214, 10, 0.1) 100%);
		border-radius: 0 0 60rpx 60rpx;

		.header-bg {
			width: 100%;
			height: 100%;
			opacity: 0.15;
		}
	}

	.content-wrapper {
		padding: 0 30rpx;
		margin-top: -60rpx;
		position: relative;
		z-index: 1;
		box-sizing: border-box;
	}

	.user-card {
		width: 100%;
		background-color: #ffffff;
		border-radius: 40rpx;
		padding: 40rpx;
		box-shadow: 0 15rpx 30rpx rgba(0, 0, 0, 0.1);
		margin-bottom: 30rpx;
		box-sizing: border-box;
		
		.page-title-section {
			text-align: center;
			margin-bottom: 30rpx;
			padding-bottom: 20rpx;
			border-bottom: 2rpx solid $bg-gradient-end;
			
			.title-text {
				font-size: 40rpx;
				color: $secondary-gold;
				font-weight: bold;
				letter-spacing: 4rpx;
			}
		}
	}

	.user-info {
		display: flex;
		align-items: center;
		flex-direction: column;
		gap: 20rpx;

		.avatar-wrap {
			position: relative;
			width: 160rpx;
			height: 160rpx;
			border-radius: 50%;
			border: 4rpx solid $bg-gradient-end;
			overflow: hidden;
			box-shadow: 0 8rpx 20rpx rgba(0,0,0,0.1);
			cursor: pointer;
			transition: transform 0.2s;
			
			&:active {
				transform: scale(0.95);
			}
			
			.avatar-img {
				width: 100%;
				height: 100%;
			}
			
			.avatar-mask {
				position: absolute;
				top: 0;
				left: 0;
				right: 0;
				bottom: 0;
				background: rgba(0, 0, 0, 0.3);
				display: flex;
				align-items: center;
				justify-content: center;
				opacity: 0;
				transition: opacity 0.2s;
			}
			
			&:active .avatar-mask {
				opacity: 1;
			}
			
			.avatar-edit-icon {
				font-size: 40rpx;
				color: #fff;
			}
		}

		.info-content {
			flex: 1;
			display: flex;
			flex-direction: column;
			justify-content: center;
			align-items: center;
			// 用户名容器（包含修改按钮）
			.name-wrap {
				display: flex;
				align-items: center;
				justify-content: center;
				gap: 12rpx;
			}
			.nickname {
				font-size: 32rpx;
				color: $text-main;
				font-weight: 600;
				display: block;
			}
			// 修改用户名图标
			.edit-name-icon {
				cursor: pointer;
				opacity: 0.7;
				transition: opacity 0.2s;
				display: flex;
				align-items: center;
				justify-content: center;
				&:active {
					opacity: 1;
				}
			}
			.tag-box {
				display: flex;
				.desc-tag {
					font-size: 22rpx;
					color: $secondary-gold;
					background: rgba(255, 149, 0, 0.1);
					padding: 4rpx 16rpx;
					border-radius: 20rpx;
				}
			}
			.login-btn {
				font-size: 34rpx;
				color: $secondary-gold;
				font-weight: bold;
				border-bottom: 4rpx solid $secondary-gold;
				cursor: pointer;
			}
		}

		.logout-icon {
			background: #f5f5f5;
			padding: 10rpx 25rpx;
			border-radius: 30rpx;
			cursor: pointer;
			.logout-text { font-size: 24rpx; color: #999; }
		}
	}

	.function-list {
		padding: 0;

		.function-group {
			background-color: #fff;
			border-radius: 40rpx;
			padding: 30rpx;
			box-shadow: 0 10rpx 25rpx rgba(0,0,0,0.03);

			.group-title-wrap {
				display: flex;
				align-items: center;
				margin-bottom: 30rpx;
				padding-left: 10rpx;
				.title-dot {
					width: 12rpx;
					height: 12rpx;
					background: $secondary-gold;
					border-radius: 50%;
					margin-right: 15rpx;
				}
				.group-title {
					font-size: 30rpx;
					color: $text-main;
					font-weight: bold;
				}
			}

			.function-item {
				display: flex;
				align-items: center;
				padding: 25rpx 10rpx;
				margin-bottom: 10rpx;
				cursor: pointer;
				
				.item-icon-wrap {
					width: 90rpx;
					height: 90rpx;
					border-radius: 30rpx;
					display: flex;
					align-items: center;
					justify-content: center;
					margin-right: 25rpx;
					
					&.icon-bg-0 { background-color: rgba(255, 149, 0, 0.1); }
					&.icon-bg-1 { background-color: rgba(255, 149, 0, 0.15); }
					&.icon-bg-2 { background-color: rgba(255, 149, 0, 0.2); }
					&.icon-bg-password { background-color: rgba(255, 149, 0, 0.1); }
					&.icon-bg-logout { background-color: rgba(255, 149, 0, 0.1); }
					&.icon-bg-delete { background-color: rgba(255, 0, 0, 0.1); }
				}

				.item-text-info {
					flex: 1;
					.item-name {
						font-size: 30rpx;
						color: $text-main;
						font-weight: 500;
						display: block;
					}
					.item-desc-mini {
						font-size: 22rpx;
						color: #bbb;
						margin-top: 4rpx;
					}
				}

				.item-arrow {
					display: flex;
					align-items: center;
					justify-content: center;
				}
			}
		}
		
		.account-group {
			margin-top: 30rpx;
			
			.function-item-danger {
				.item-name {
					color: #FF4444;
				}
			}
		}
	}

	.footer-info {
		padding: 40rpx 0;
		text-align: center;
		display: flex;
		flex-direction: column;
		gap: 15rpx;
		
		.copyright { 
			font-size: 24rpx; 
			color: #000000; 
			font-family: "Courier New"; 
		}
		
		.version {
			font-size: 22rpx;
			color: #8E8E93;
			font-family: "Courier New";
		}
		
		.icp-number {
			font-size: 22rpx;
			color: #b0b0b0;
			font-family: "Courier New";
		}
	}
	
	.footer-spacer {
		height: 100rpx;
		width: 100%;
	}

	/* 原生弹窗遮罩层 */
	.modal-mask {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		background-color: rgba(0, 0, 0, 0.5);
		display: flex;
		align-items: center;
		justify-content: center;
		z-index: 9999;
	}

	/* 原生修改用户名弹窗样式 */
	.edit-name-popup {
		width: 80%;
		background-color: #fff;
		border-radius: 30rpx;
		padding: 40rpx;
		box-sizing: border-box;

		.popup-title {
			font-size: 32rpx;
			color: $text-main;
			font-weight: bold;
			text-align: center;
			margin-bottom: 30rpx;
		}

		.input-wrap {
			margin-bottom: 30rpx;

			.name-input {
				width: 100%;
				height: 80rpx;
				border: 2rpx solid #eee;
				border-radius: 20rpx;
				padding: 0 20rpx;
				font-size: 28rpx;
				box-sizing: border-box;
			}
		}

		.btn-group {
			display: flex;
			gap: 20rpx;

			.cancel-btn, .confirm-btn {
				flex: 1;
				height: 80rpx;
				line-height: 80rpx;
				border-radius: 20rpx;
				font-size: 28rpx;
				text-align: center;
				cursor: pointer;
			}

			.cancel-btn {
				background-color: #f5f5f5;
				color: #999;
			}

			.confirm-btn {
				background-color: $secondary-gold;
				color: #fff;
			}
		}
	}
	
	/* 修改密码弹窗样式 */
	.change-password-popup {
		width: 80%;
		background-color: #fff;
		border-radius: 30rpx;
		padding: 40rpx;
		box-sizing: border-box;

		.popup-title {
			font-size: 32rpx;
			color: $text-main;
			font-weight: bold;
			text-align: center;
			margin-bottom: 30rpx;
		}

		.input-wrap {
			margin-bottom: 30rpx;

			.input-label {
				font-size: 26rpx;
				color: $text-main;
				font-weight: 500;
				margin-bottom: 15rpx;
				display: block;
			}

			.password-input {
				width: 100%;
				height: 80rpx;
				border: 2rpx solid #eee;
				border-radius: 20rpx;
				padding: 0 20rpx;
				font-size: 28rpx;
				box-sizing: border-box;
				
				&:focus {
					border-color: $secondary-gold;
				}
			}
		}

		.btn-group {
			display: flex;
			gap: 20rpx;
			margin-top: 20rpx;

			.cancel-btn, .confirm-btn {
				flex: 1;
				height: 80rpx;
				line-height: 80rpx;
				border-radius: 20rpx;
				font-size: 28rpx;
				text-align: center;
				cursor: pointer;
			}

			.cancel-btn {
				background-color: #f5f5f5;
				color: #999;
			}

			.confirm-btn {
				background-color: $secondary-gold;
				color: #fff;
			}
		}
	}
</style>