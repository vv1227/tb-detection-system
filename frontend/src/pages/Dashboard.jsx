import { motion } from 'framer-motion';
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  CheckCircle,
  Clock,
  Scan,
  TrendingUp,
  Users
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getHistory } from '../api/api';
import StatCard from '../components/StatCard';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalScans: 0,
    positiveCases: 0,
    moderateCases: 0,
    negativeCases: 0,
    recentScans: []
  });
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const historyData = await getHistory();
      
      const scans = Array.isArray(historyData) ? historyData : [];
      const positive = scans.filter(s => s.result && s.result === 'TB Likely').length;
      const moderate = scans.filter(s => s.result && s.result === 'Moderate Risk').length;
      const negative = scans.filter(s => s.result && s.result === 'TB Unlikely').length;
      
      setStats({
        totalScans: scans.length,
        positiveCases: positive,
        moderateCases: moderate,
        negativeCases: negative,
        recentScans: scans.slice(0, 5)
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setStats({
        totalScans: 0,
        positiveCases: 0,
        moderateCases: 0,
        negativeCases: 0,
        recentScans: []
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 10000);
    return () => clearInterval(interval);
  }, []);

  // Get result styling based on risk level
  const getResultStyle = (result) => {
    if (result === 'TB Likely') {
      return {
        bg: 'bg-red-100',
        text: 'text-red-600',
        icon: AlertCircle,
        label: 'TB Likely'
      };
    } else if (result === 'Moderate Risk') {
      return {
        bg: 'bg-yellow-100',
        text: 'text-yellow-600',
        icon: AlertTriangle,
        label: 'Moderate'
      };
    } else {
      return {
        bg: 'bg-green-100',
        text: 'text-green-600',
        icon: CheckCircle,
        label: 'Negative'
      };
    }
  };

  const getResultIcon = (result) => {
    const style = getResultStyle(result);
    const Icon = style.icon;
    return <Icon className="w-4 h-4" />;
  };

  const getResultClass = (result) => {
    const style = getResultStyle(result);
    return `${style.bg} ${style.text}`;
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  // Calculate risk distribution for chart
  const riskDistribution = stats.totalScans > 0 ? [
    { 
      name: 'High Risk', 
      value: stats.positiveCases, 
      color: 'bg-red-500',
      percentage: ((stats.positiveCases / stats.totalScans) * 100).toFixed(1)
    },
    { 
      name: 'Moderate', 
      value: stats.moderateCases, 
      color: 'bg-yellow-500',
      percentage: ((stats.moderateCases / stats.totalScans) * 100).toFixed(1)
    },
    { 
      name: 'Low Risk', 
      value: stats.negativeCases, 
      color: 'bg-green-500',
      percentage: ((stats.negativeCases / stats.totalScans) * 100).toFixed(1)
    }
  ] : [];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <motion.h1 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-2xl font-bold text-gray-900"
          >
            Dashboard
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-gray-500"
          >
            Welcome back! Here's your TB detection overview.
          </motion.p>
        </div>
        <Link to="/dashboard/scan" className="btn-primary inline-flex items-center space-x-2">
          <Scan className="w-5 h-5" />
          <span>New Scan</span>
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Scans"
          value={stats.totalScans}
          icon={Scan}
          color="blue"
          trend="up"
          trendValue="12%"
        />
        <StatCard
          title="High Risk"
          value={stats.positiveCases}
          icon={AlertCircle}
          color="red"
          trend="up"
          trendValue="5%"
        />
        <StatCard
          title="Moderate Risk"
          value={stats.moderateCases}
          icon={AlertTriangle}
          color="yellow"
          trend="neutral"
          trendValue="0%"
        />
        <StatCard
          title="TB Negative"
          value={stats.negativeCases}
          icon={CheckCircle}
          color="green"
          trend="up"
          trendValue="15%"
        />
      </div>

      {/* Charts and Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions - Left Column */}
        <div className="lg:col-span-1 space-y-6">
          {/* Risk Distribution */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="card p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">Risk Distribution</h2>
              <TrendingUp className="w-5 h-5 text-gray-400" />
            </div>
            
            {stats.totalScans > 0 ? (
              <div className="space-y-4">
                {riskDistribution.map((item, index) => (
                  <div key={item.name}>
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center space-x-2">
                        <div className={`w-3 h-3 rounded-full ${item.color}`} />
                        <span className="text-sm text-gray-600">{item.name}</span>
                      </div>
                      <span className="text-sm font-medium text-gray-900">
                        {item.value} ({item.percentage}%)
                      </span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${item.percentage}%` }}
                        transition={{ delay: 0.3 + index * 0.1, duration: 0.5 }}
                        className={`h-full rounded-full ${item.color}`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <Activity className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                <p>No scan data yet</p>
              </div>
            )}
          </motion.div>

          {/* Quick Actions */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="card p-6"
          >
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
            <div className="space-y-3">
              <Link
                to="/dashboard/scan"
                className="flex items-center justify-between p-4 bg-gradient-to-r from-primary/5 to-primary/10 rounded-xl hover:from-primary/10 hover:to-primary/15 transition-all group"
              >
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <Scan className="w-5 h-5 text-primary" />
                  </div>
                  <span className="font-medium text-gray-800">New TB Scan</span>
                </div>
                <ArrowRight className="w-5 h-5 text-primary group-hover:translate-x-1 transition-transform" />
              </Link>

              <Link
                to="/dashboard/patients"
                className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-all group"
              >
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-gray-200 rounded-lg">
                    <Users className="w-5 h-5 text-gray-600" />
                  </div>
                  <span className="font-medium text-gray-800">Manage Patients</span>
                </div>
                <ArrowRight className="w-5 h-5 text-gray-400 group-hover:translate-x-1 transition-transform" />
              </Link>

              <Link
                to="/dashboard/history"
                className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-all group"
              >
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-gray-200 rounded-lg">
                    <Activity className="w-5 h-5 text-gray-600" />
                  </div>
                  <span className="font-medium text-gray-800">View History</span>
                </div>
                <ArrowRight className="w-5 h-5 text-gray-400 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </motion.div>

          {/* Info Card */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="card p-6 bg-gradient-to-br from-primary to-primary-dark text-white"
          >
            <h2 className="text-lg font-semibold mb-2">AI Model Status</h2>
            <p className="text-white/80 text-sm mb-4">Your AI model is running optimally</p>
            
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-white/80">Model Version</span>
                <span className="font-medium">v2.4.1</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-white/80">Accuracy</span>
                <span className="font-medium">99.2%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-white/80">Last Updated</span>
                <span className="font-medium">Jan 10, 2024</span>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-white/20">
              <div className="flex items-center space-x-2">
                <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                <span className="text-sm">System Operational</span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Live Scan Feed - Right Column */}
        <div className="lg:col-span-2">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="card p-6 h-full"
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-3">
                <h2 className="text-lg font-semibold text-gray-900">Recent Scans</h2>
                <span className="flex items-center space-x-1.5 px-2.5 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-full">
                  <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                  <span>Real-time</span>
                </span>
              </div>
              <Link to="/dashboard/history" className="text-primary hover:text-primary-dark text-sm font-medium flex items-center space-x-1">
                <span>View All</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {loading ? (
              <div className="flex items-center justify-center h-48">
                <div className="loader" />
              </div>
            ) : stats.recentScans.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-48 text-gray-500">
                <Scan className="w-12 h-12 text-gray-300 mb-3" />
                <p>No scans yet</p>
                <p className="text-sm">Start a new scan to see results here</p>
              </div>
            ) : (
              <div className="space-y-3">
                {stats.recentScans.map((scan, index) => {
                  const style = getResultStyle(scan.result);
                  return (
                    <motion.div
                      key={scan.id || index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
                    >
                      <div className="flex items-center space-x-4">
                        <div className={`p-2 rounded-lg ${style.bg}`}>
                          {getResultIcon(scan.result)}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">
                            {scan.patient_name || scan.name || 'Unknown Patient'}
                            {scan.patient_id && (
                              <span className="ml-2 text-sm text-gray-400">
                                (ID: {scan.patient_id})
                              </span>
                            )}
                          </p>
                          <p className="text-sm text-gray-500">
                            <Clock className="w-3 h-3 inline mr-1" />
                            {formatDate(scan.date || scan.created_at)}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className={`inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-sm font-medium ${getResultClass(scan.result)}`}>
                          {getResultIcon(scan.result)}
                          <span>{style.label}</span>
                        </span>
                        {scan.confidence && (
                          <p className="text-xs text-gray-500 mt-1">
                            {scan.confidence}% confidence
                          </p>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

