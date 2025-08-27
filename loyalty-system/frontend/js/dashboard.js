import { api } from './api.js';

document.addEventListener('DOMContentLoaded', async function () {
  // Check if user is logged in
  const currentUser = JSON.parse(localStorage.getItem('currentUser'));
  if (!currentUser) {
    window.location.href = 'index.html';
    return;
  }

  // Update user info display
  updateUserInfo(currentUser);

  // Load rewards
  await loadRewards(currentUser);

  // Add logout functionality
  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', function () {
      localStorage.removeItem('currentUser');
      window.location.href = 'index.html';
    });
  }
});

function updateUserInfo(user) {
  document.getElementById('user-name').textContent = user.username;
  document.getElementById('user-points').textContent = user.points;
  document.getElementById('user-tier').textContent = user.tier;
}

async function loadRewards(user) {
  const rewardsContainer = document.getElementById('rewards-container');
  const result = await api.getRewards();

  if (result.success) {
    rewardsContainer.innerHTML = '';
    result.rewards.forEach(reward => {
      const rewardElement = createRewardElement(reward, user);
      rewardsContainer.appendChild(rewardElement);
    });
  } else {
    rewardsContainer.innerHTML = `<p class="error">Failed to load rewards: ${result.message}</p>`;
  }
}

function createRewardElement(reward, user) {
  const div = document.createElement('div');
  div.className = 'reward-card';
  div.innerHTML = `
        <h3>${reward.name}</h3>
        <p>${reward.description}</p>
        <p><strong>Cost: ${reward.cost} points</strong></p>
        <p>Stock: ${reward.stock} available</p>
        <button onclick="redeemReward(${reward.id}, ${reward.cost})" 
                ${user.points < reward.cost || reward.stock <= 0 ? 'disabled' : ''}>
            Redeem
        </button>
    `;
  return div;
}

// Global function for button click
window.redeemReward = async function (rewardId, cost) {
  const currentUser = JSON.parse(localStorage.getItem('currentUser'));

  const result = await api.redeemReward({
    user_id: currentUser.id,
    reward_id: rewardId
  });

  if (result.success) {
    alert('Reward redeemed successfully!');
    // Update user points
    currentUser.points = result.new_balance;
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    updateUserInfo(currentUser);
    await loadRewards(currentUser);
  } else {
    alert(`Redemption failed: ${result.message}`);
  }
};