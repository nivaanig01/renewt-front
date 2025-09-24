import React, { useState, useEffect } from 'react';
import { rewardsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { 
  Gift, 
  Coins, 
  Trophy, 
  History, 
  Calendar,
  ExternalLink,
  Star,
  TrendingUp,
  Award,
  Zap
} from 'lucide-react';
import { formatDistance } from 'date-fns';
import toast from 'react-hot-toast';

const Rewards = () => {
  const { user, updateUser } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(false);

  // State for different sections
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState([]);
  const [availableRewards, setAvailableRewards] = useState([]);
  const [vouchers, setVouchers] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [userRank, setUserRank] = useState(null);

  useEffect(() => {
    if (activeTab === 'overview') {
      fetchBalance();
      fetchAvailableRewards();
    } else if (activeTab === 'transactions') {
      fetchTransactions();
    } else if (activeTab === 'vouchers') {
      fetchVouchers();
    } else if (activeTab === 'leaderboard') {
      fetchLeaderboard();
    }
  }, [activeTab]);

  const fetchBalance = async () => {
    try {
      setLoading(true);
      const response = await rewardsAPI.getBalance();
      setBalance(response.data.data.ecoPoints);
    } catch (error) {
      toast.error('Failed to load balance');
    } finally {
      setLoading(false);
    }
  };

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const response = await rewardsAPI.getTransactions();
      setTransactions(response.data.data.transactions);
    } catch (error) {
      toast.error('Failed to load transactions');
    } finally {
      setLoading(false);
    }
  };

  const fetchAvailableRewards = async () => {
    try {
      const response = await rewardsAPI.getAvailable();
      setAvailableRewards(response.data.data.rewards);
    } catch (error) {
      toast.error('Failed to load rewards');
    }
  };

  const fetchVouchers = async () => {
    try {
      setLoading(true);
      const response = await rewardsAPI.getVouchers();
      setVouchers(response.data.data);
    } catch (error) {
      toast.error('Failed to load vouchers');
    } finally {
      setLoading(false);
    }
  };

  const fetchLeaderboard = async () => {
    try {
      setLoading(true);
      const response = await rewardsAPI.getLeaderboard();
      setLeaderboard(response.data.data.leaderboard);
      setUserRank(response.data.data.userRank);
    } catch (error) {
      toast.error('Failed to load leaderboard');
    } finally {
      setLoading(false);
    }
  };

  const handleRedeemReward = async (reward) => {
    if (user.ecoPoints < reward.pointsRequired) {
      toast.error('Insufficient eco-points');
      return;
    }

    try {
      setLoading(true);
      let response;

      if (reward.type === 'discount') {
        response = await rewardsAPI.redeemDiscount({
          rewardId: reward.id,
          points: reward.pointsRequired,
          discountPercentage: reward.discount
        });
      } else {
        response = await rewardsAPI.redeemService({
          rewardId: reward.id,
          points: reward.pointsRequired,
          serviceType: reward.id
        });
      }

      toast.success('Reward redeemed successfully!');
      updateUser({ ecoPoints: response.data.data.remainingPoints });
      setBalance(response.data.data.remainingPoints);

      // Refresh vouchers if on vouchers tab
      if (activeTab === 'vouchers') {
        fetchVouchers();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to redeem reward');
    } finally {
      setLoading(false);
    }
  };

  const getTransactionIcon = (source) => {
    const icons = {
      pickup_request: '📦',
      marketplace_sale: '🛒',
      center_review: '⭐',
      referral: '👥',
      tutorial_completion: '📚',
      redemption_discount: '🎯',
      redemption_voucher: '🎫',
      signup_bonus: '🎉'
    };
    return icons[source] || '💰';
  };

  const getTransactionColor = (type) => {
    return type === 'earned' ? 'text-green-600' : 'text-red-600';
  };

  const TabButton = ({ id, label, icon: Icon }) => (
    <button
      onClick={() => setActiveTab(id)}
      className={`flex items-center px-4 py-2 rounded-lg font-medium transition-colors ${
        activeTab === id
          ? 'bg-primary-600 text-white'
          : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
      }`}
    >
      <Icon size={20} className="mr-2" />
      {label}
    </button>
  );

  const RewardCard = ({ reward }) => (
    <div className="card-hover">
      <div className="text-center mb-4">
        <div className="text-4xl mb-2">{reward.icon}</div>
        <h3 className="font-semibold text-lg text-gray-900 mb-2">
          {reward.title}
        </h3>
        <p className="text-gray-600 text-sm mb-4">
          {reward.description}
        </p>
      </div>

      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center text-primary-600 font-semibold">
          <Coins size={20} className="mr-1" />
          {reward.pointsRequired} points
        </div>
        <span className="badge badge-blue">
          {reward.validityDays} days validity
        </span>
      </div>

      <button
        onClick={() => handleRedeemReward(reward)}
        disabled={loading || user.ecoPoints < reward.pointsRequired}
        className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {user.ecoPoints < reward.pointsRequired ? 'Insufficient Points' : 'Redeem Now'}
      </button>
    </div>
  );

  const VoucherCard = ({ voucher, type }) => {
    const isExpired = new Date() > new Date(voucher.redemptionDetails.expiryDate);
    const isUsed = voucher.redemptionDetails.usedAt;

    return (
      <div className={`card ${isExpired || isUsed ? 'opacity-60' : ''}`}>
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="font-semibold text-gray-900">
              {voucher.redemptionDetails.discountPercentage 
                ? `${voucher.redemptionDetails.discountPercentage}% Discount`
                : voucher.redemptionDetails.serviceType?.replace('_', ' ')}
            </h3>
            <p className="text-gray-600 text-sm">
              Code: <span className="font-mono">{voucher.redemptionDetails.voucherCode}</span>
            </p>
          </div>
          <div className="text-right">
            <span className={`badge ${
              isUsed ? 'badge-gray' : isExpired ? 'badge-red' : 'badge-green'
            }`}>
              {isUsed ? 'Used' : isExpired ? 'Expired' : 'Active'}
            </span>
          </div>
        </div>

        <div className="text-sm text-gray-600 space-y-1">
          <p>Expires: {new Date(voucher.redemptionDetails.expiryDate).toLocaleDateString()}</p>
          <p>Redeemed: {formatDistance(new Date(voucher.createdAt), new Date(), { addSuffix: true })}</p>
          {isUsed && (
            <p>Used: {new Date(voucher.redemptionDetails.usedAt).toLocaleDateString()}</p>
          )}
        </div>
      </div>
    );
  };

  const LeaderboardItem = ({ user: leaderUser, rank }) => (
    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
      <div className="flex items-center space-x-3">
        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
          rank === 1 ? 'bg-yellow-100 text-yellow-800' :
          rank === 2 ? 'bg-gray-100 text-gray-800' :
          rank === 3 ? 'bg-orange-100 text-orange-800' :
          'bg-blue-100 text-blue-800'
        }`}>
          {rank <= 3 ? (rank === 1 ? '🥇' : rank === 2 ? '🥈' : '🥉') : rank}
        </div>

        <img
          src={leaderUser.profileImage || '/api/placeholder/40/40'}
          alt={leaderUser.name}
          className="w-10 h-10 rounded-full"
        />

        <div>
          <p className="font-medium text-gray-900">{leaderUser.name}</p>
          <p className="text-sm text-gray-600">Eco Champion</p>
        </div>
      </div>

      <div className="text-right">
        <p className="font-bold text-primary-600 flex items-center">
          <Coins size={16} className="mr-1" />
          {leaderUser.ecoPoints}
        </p>
        <p className="text-xs text-gray-500">points</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Eco-Points & Rewards
          </h1>
          <p className="text-gray-600">
            Earn points for sustainable actions and redeem amazing rewards
          </p>
        </div>

        {/* Points Balance Card */}
        <div className="card mb-8 text-center bg-gradient-to-r from-primary-600 to-primary-700 text-white">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="mb-4 md:mb-0">
              <h2 className="text-2xl font-bold mb-2">Your Eco-Points Balance</h2>
              <div className="flex items-center justify-center text-4xl font-bold">
                <Coins size={40} className="mr-2" />
                {user?.ecoPoints || 0}
              </div>
            </div>

            <div className="text-center md:text-right">
              <p className="text-primary-100 mb-2">Keep earning points by:</p>
              <ul className="text-sm text-primary-100 space-y-1">
                <li>📦 Requesting pickups</li>
                <li>🛒 Selling items</li>
                <li>⭐ Reviewing centers</li>
                <li>👥 Referring friends</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 mb-8">
          <TabButton id="overview" label="Overview" icon={Gift} />
          <TabButton id="transactions" label="Transactions" icon={History} />
          <TabButton id="vouchers" label="My Vouchers" icon={Award} />
          <TabButton id="leaderboard" label="Leaderboard" icon={Trophy} />
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Available Rewards</h2>

            {loading ? (
              <div className="text-center py-12">
                <div className="spinner-lg mx-auto"></div>
                <p className="text-gray-600 mt-4">Loading rewards...</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {availableRewards.map((reward) => (
                  <RewardCard key={reward.id} reward={reward} />
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'transactions' && (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Transaction History</h2>

            {loading ? (
              <div className="text-center py-12">
                <div className="spinner-lg mx-auto"></div>
                <p className="text-gray-600 mt-4">Loading transactions...</p>
              </div>
            ) : transactions.length > 0 ? (
              <div className="space-y-4">
                {transactions.map((transaction) => (
                  <div key={transaction._id} className="card">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="text-2xl">
                          {getTransactionIcon(transaction.source)}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">
                            {transaction.description}
                          </p>
                          <p className="text-sm text-gray-600">
                            {formatDistance(new Date(transaction.createdAt), new Date(), { addSuffix: true })}
                          </p>
                        </div>
                      </div>

                      <div className="text-right">
                        <p className={`font-bold text-lg ${getTransactionColor(transaction.type)}`}>
                          {transaction.type === 'earned' ? '+' : ''}{transaction.points}
                        </p>
                        <p className="text-sm text-gray-600">points</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <History size={64} className="mx-auto text-gray-400 mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  No transactions yet
                </h3>
                <p className="text-gray-600">
                  Start earning eco-points by using our platform!
                </p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'vouchers' && (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">My Vouchers</h2>

            {loading ? (
              <div className="text-center py-12">
                <div className="spinner-lg mx-auto"></div>
                <p className="text-gray-600 mt-4">Loading vouchers...</p>
              </div>
            ) : (
              <div className="space-y-8">
                {vouchers.activeVouchers?.length > 0 && (
                  <div>
                    <h3 className="text-lg font-semibold text-green-600 mb-4 flex items-center">
                      <Zap size={20} className="mr-2" />
                      Active Vouchers ({vouchers.activeVouchers.length})
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {vouchers.activeVouchers.map((voucher) => (
                        <VoucherCard key={voucher._id} voucher={voucher} type="active" />
                      ))}
                    </div>
                  </div>
                )}

                {vouchers.usedVouchers?.length > 0 && (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-600 mb-4">
                      Used Vouchers ({vouchers.usedVouchers.length})
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {vouchers.usedVouchers.map((voucher) => (
                        <VoucherCard key={voucher._id} voucher={voucher} type="used" />
                      ))}
                    </div>
                  </div>
                )}

                {vouchers.expiredVouchers?.length > 0 && (
                  <div>
                    <h3 className="text-lg font-semibold text-red-600 mb-4">
                      Expired Vouchers ({vouchers.expiredVouchers.length})
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {vouchers.expiredVouchers.map((voucher) => (
                        <VoucherCard key={voucher._id} voucher={voucher} type="expired" />
                      ))}
                    </div>
                  </div>
                )}

                {(!vouchers.activeVouchers?.length && !vouchers.usedVouchers?.length && !vouchers.expiredVouchers?.length) && (
                  <div className="text-center py-12">
                    <Award size={64} className="mx-auto text-gray-400 mb-4" />
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">
                      No vouchers yet
                    </h3>
                    <p className="text-gray-600 mb-6">
                      Redeem rewards to get vouchers and save on purchases!
                    </p>
                    <button
                      onClick={() => setActiveTab('overview')}
                      className="btn-primary"
                    >
                      Browse Rewards
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {activeTab === 'leaderboard' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Eco Champions Leaderboard</h2>
              {userRank && (
                <div className="text-right">
                  <p className="text-sm text-gray-600">Your Rank</p>
                  <p className="text-2xl font-bold text-primary-600">#{userRank}</p>
                </div>
              )}
            </div>

            {loading ? (
              <div className="text-center py-12">
                <div className="spinner-lg mx-auto"></div>
                <p className="text-gray-600 mt-4">Loading leaderboard...</p>
              </div>
            ) : leaderboard.length > 0 ? (
              <div className="space-y-3">
                {leaderboard.map((leaderUser, index) => (
                  <LeaderboardItem 
                    key={leaderUser._id} 
                    user={leaderUser} 
                    rank={leaderUser.rank}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Trophy size={64} className="mx-auto text-gray-400 mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  Leaderboard coming soon
                </h3>
                <p className="text-gray-600">
                  Keep earning points to see your ranking!
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Rewards;
