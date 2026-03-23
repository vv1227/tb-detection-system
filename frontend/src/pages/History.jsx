import { motion } from 'framer-motion';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle,
  Clock,
  Download,
  Eye,
  Filter,
  Loader2,
  RefreshCw,
  Search,
  XCircle
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { getHistory } from '../api/api';

const History = () => {
  const [scans, setScans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterResult, setFilterResult] = useState('all');
  const [selectedScan, setSelectedScan] = useState(null);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
  setLoading(true);
  try {
    const apiData = await getHistory();

    if (!Array.isArray(apiData)) {
      console.error("Invalid API response:", apiData);
      setScans([]);
      return;
    }

    const mapped = apiData.map((item) => ({
      id: item._id || item.id,
      patientId: item.patient_id || '-',
      name: item.patient_name || 'Unknown',
      age: item.age ?? '-',
      date: item.date || '-',
      time: item.time || '',
      result: item.result || 'TB Unlikely',
      confidence: item.confidence ?? 0,
      reportUrl: item.report_url || null,
      heatmapUrl: item.heatmap_url || null,
    }));

    setScans(mapped);

  } catch (error) {
    console.error('Error fetching history:', error.response?.data || error.message);
    setScans([]);
  } finally {
    setLoading(false);
  }
};

  const filteredScans = scans.filter(scan => {
    const matchesSearch = scan.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         scan.date.includes(searchTerm) ||
                         (scan.patientId && scan.patientId.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesFilter = filterResult === 'all' || 
                         (filterResult === 'positive' && (scan.result === 'TB Likely' || scan.result === 'Moderate Risk')) ||
                         (filterResult === 'negative' && scan.result === 'TB Unlikely');
    return matchesSearch && matchesFilter;
  });

  // Get result styling based on risk level
  const getResultStyle = (result) => {
    if (result === 'TB Likely') {
      return {
        bg: 'bg-red-100',
        text: 'text-red-700',
        border: 'border-red-200',
        icon: AlertCircle,
        label: 'TB Likely'
      };
    } else if (result === 'Moderate Risk') {
      return {
        bg: 'bg-yellow-100',
        text: 'text-yellow-700',
        border: 'border-yellow-200',
        icon: AlertTriangle,
        label: 'Moderate Risk'
      };
    } else {
      return {
        bg: 'bg-green-100',
        text: 'text-green-700',
        border: 'border-green-200',
        icon: CheckCircle,
        label: 'TB Negative'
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

  const stats = {
    total: scans.length,
    positive: scans.filter(s => s.result === 'TB Likely').length,
    moderate: scans.filter(s => s.result === 'Moderate Risk').length,
    negative: scans.filter(s => s.result === 'TB Unlikely').length
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Scan History</h1>
          <p className="text-gray-500">View and manage all TB detection records</p>
        </div>
        <button 
          onClick={fetchHistory}
          className="inline-flex items-center space-x-2 px-4 py-2 bg-white border border-gray-200 text-gray-700 font-medium rounded-xl hover:bg-gray-50 transition-colors"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card p-4 flex items-center space-x-4">
          <div className="p-3 bg-blue-100 rounded-xl">
            <Search className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Total Scans</p>
            <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
          </div>
        </div>
        <div className="card p-4 flex items-center space-x-4">
          <div className="p-3 bg-red-100 rounded-xl">
            <AlertCircle className="w-5 h-5 text-red-600" />
          </div>
          <div>
            <p className="text-sm text-gray-500">TB Likely</p>
            <p className="text-2xl font-bold text-red-600">{stats.positive}</p>
          </div>
        </div>
        <div className="card p-4 flex items-center space-x-4">
          <div className="p-3 bg-yellow-100 rounded-xl">
            <AlertTriangle className="w-5 h-5 text-yellow-600" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Moderate Risk</p>
            <p className="text-2xl font-bold text-yellow-600">{stats.moderate}</p>
          </div>
        </div>
        <div className="card p-4 flex items-center space-x-4">
          <div className="p-3 bg-green-100 rounded-xl">
            <CheckCircle className="w-5 h-5 text-green-600" />
          </div>
          <div>
            <p className="text-sm text-gray-500">TB Negative</p>
            <p className="text-2xl font-bold text-green-600">{stats.negative}</p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="card p-4">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <input
              type="text"
              placeholder="Search by patient name, ID, or date..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field pr-12"
            />
            <Search className="absolute right-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          </div>
          
          {/* Filter */}
          <div className="flex items-center space-x-2">
            <Filter className="w-5 h-5 text-gray-400" />
            <select
              value={filterResult}
              onChange={(e) => setFilterResult(e.target.value)}
              className="input-field w-auto"
            >
              <option value="all">All Results</option>
              <option value="positive">TB Likely</option>
              <option value="moderate">Moderate Risk</option>
              <option value="negative">TB Negative</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results Table */}
      <div className="card overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : filteredScans.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-gray-500">
            <Search className="w-12 h-12 text-gray-300 mb-4" />
            <p className="text-lg font-medium">No scans found</p>
            <p className="text-sm">Try adjusting your search or filter</p>
          </div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Patient ID</th>
                  <th>Date & Time</th>
                  <th>Result</th>
                  <th>Confidence</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredScans.map((scan, index) => (
                  <motion.tr
                    key={scan.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <td>
                      <div>
                        <p className="font-medium text-gray-900">{scan.name}</p>
                        <p className="text-sm text-gray-500">{scan.age} years old</p>
                      </div>
                    </td>
                    <td className="font-medium text-gray-900">{scan.patientId || '-'}</td>
                    <td>
                      <div className="flex items-center space-x-2 text-gray-600">
                        <Clock className="w-4 h-4 text-gray-400" />
                        <div>
                          <p className="text-sm">{scan.date}</p>
                          <p className="text-xs text-gray-400">{scan.time}</p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={`inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-sm font-medium ${getResultClass(scan.result)}`}>
                        {getResultIcon(scan.result)}
                        <span>{getResultStyle(scan.result).label}</span>
                      </span>
                    </td>
                    <td>
                      <div className="flex items-center space-x-2">
                        <div className="w-20 h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full ${
                              scan.result === 'TB Likely' 
                                ? 'bg-red-500' 
                                : scan.result === 'Moderate Risk'
                                ? 'bg-yellow-500'
                                : 'bg-green-500'
                            }`}
                            style={{ width: `${scan.confidence}%` }}
                          />
                        </div>
                        <span className="text-sm font-medium">{scan.confidence}%</span>
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center space-x-2">
                        {scan.reportUrl && (
                          <a
                            href={scan.reportUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                            title="Download PDF Report"
                          >
                            <Download className="w-4 h-4 text-gray-500" />
                          </a>
                        )}
                        {scan.heatmapUrl && (
                          <button
                            onClick={() => setSelectedScan(scan)}
                            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                            title="View Heatmap"
                          >
                            <Eye className="w-4 h-4 text-gray-500" />
                          </button>
                        )}
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* View Details Modal */}
      {selectedScan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="card p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900">Scan Details</h2>
              <button 
                onClick={() => setSelectedScan(null)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <XCircle className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500">Patient ID</p>
                  <p className="font-medium text-gray-900">{selectedScan.patientId || '-'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Patient Name</p>
                  <p className="font-medium text-gray-900">{selectedScan.name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Age</p>
                  <p className="font-medium text-gray-900">{selectedScan.age} years</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Date</p>
                  <p className="font-medium text-gray-900">{selectedScan.date}</p>
                </div>
              </div>

              <div className="border-t border-gray-100 pt-4">
                <div className="flex items-center justify-between mb-4">
                  <p className="text-sm text-gray-500">Result</p>
                  <span className={`inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-sm font-medium ${getResultClass(selectedScan.result)}`}>
                    {getResultIcon(selectedScan.result)}
                    <span>{getResultStyle(selectedScan.result).label}</span>
                  </span>
                </div>

                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-500">Final Confidence</span>
                      <span className="font-medium">
                        {selectedScan.confidence != null ? `${selectedScan.confidence}%` : 'N/A'}
                      </span>
                    </div>
                    <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          selectedScan.result === 'TB Likely' 
                            ? 'bg-red-500' 
                            : selectedScan.result === 'Moderate Risk'
                            ? 'bg-yellow-500'
                            : 'bg-green-500'
                        }`}
                        style={{ width: `${selectedScan.confidence || 0}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-col sm:flex-row gap-3">
              {selectedScan.reportUrl && (
                <a
                  href={selectedScan.reportUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 btn-primary text-center flex items-center justify-center space-x-2"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Report</span>
                </a>
              )}
              <button 
                onClick={() => setSelectedScan(null)}
                className="flex-1 px-4 py-3 bg-gray-100 text-gray-700 font-medium rounded-xl hover:bg-gray-200 transition-colors"
              >
                Close
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default History;

