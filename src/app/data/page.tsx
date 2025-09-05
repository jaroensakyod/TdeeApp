'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Database, Download, Upload, FileText, Shield, ArrowLeft } from 'lucide-react';
import BackupManager from '@/components/backup/BackupManager';

interface ExportOptions {
  dataType: 'all' | 'food_logs' | 'exercise_logs' | 'weight_logs' | 'measurements' | 'goals';
  format: 'csv' | 'json';
  startDate?: string;
  endDate?: string;
}

export default function DataManagementPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'export' | 'backup'>('export');
  const [isExporting, setIsExporting] = useState(false);
  const [exportOptions, setExportOptions] = useState<ExportOptions>({
    dataType: 'all',
    format: 'csv',
  });
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const dataTypeOptions = [
    { value: 'all', label: 'All Data', description: 'Export all your data in one file' },
    { value: 'food_logs', label: 'Food Logs', description: 'Your food intake records' },
    { value: 'exercise_logs', label: 'Exercise Logs', description: 'Your workout and activity records' },
    { value: 'weight_logs', label: 'Weight Logs', description: 'Your weight tracking data' },
    { value: 'measurements', label: 'Body Measurements', description: 'Your body measurement records' },
    { value: 'goals', label: 'Progress Goals', description: 'Your health and fitness goals' },
  ];

  const handleExport = async () => {
    setIsExporting(true);
    setError(null);
    setSuccess(null);

    try {
      const response = await fetch('/api/export', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(exportOptions),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Export failed');
      }

      // Get the filename from the response headers
      const contentDisposition = response.headers.get('Content-Disposition');
      const filenameMatch = contentDisposition?.match(/filename="(.+)"/);
      const filename = filenameMatch ? filenameMatch[1] : `export.${exportOptions.format}`;

      // Create blob and download
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      setSuccess('Data exported successfully!');
    } catch (error) {
      console.error('Export error:', error);
      setError(error instanceof Error ? error.message : 'Export failed. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  const clearMessages = () => {
    setError(null);
    setSuccess(null);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => router.back()}
            className="btn btn-ghost btn-sm mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </button>
          
          <div className="flex items-center space-x-3 mb-2">
            <Database className="w-8 h-8 text-blue-600" />
            <h1 className="text-3xl font-bold text-gray-900">Data Management</h1>
          </div>
          <p className="text-gray-600">
            Export your data or create backups to keep your health information safe.
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="tabs tabs-boxed mb-8">
          <button
            className={`tab ${activeTab === 'export' ? 'tab-active' : ''}`}
            onClick={() => setActiveTab('export')}
          >
            <FileText className="w-4 h-4 mr-2" />
            Export Data
          </button>
          <button
            className={`tab ${activeTab === 'backup' ? 'tab-active' : ''}`}
            onClick={() => setActiveTab('backup')}
          >
            <Shield className="w-4 h-4 mr-2" />
            Backup & Restore
          </button>
        </div>

        {/* Export Tab */}
        {activeTab === 'export' && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Export Your Data</h2>
            
            {/* Data Type Selection */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-3">
                What data would you like to export?
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {dataTypeOptions.map((option) => (
                  <label
                    key={option.value}
                    className={`cursor-pointer border rounded-lg p-4 transition-colors ${
                      exportOptions.dataType === option.value
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="dataType"
                      value={option.value}
                      checked={exportOptions.dataType === option.value}
                      onChange={(e) => setExportOptions(prev => ({ ...prev, dataType: e.target.value as any }))}
                      className="sr-only"
                    />
                    <div className="font-medium text-gray-900">{option.label}</div>
                    <div className="text-sm text-gray-600">{option.description}</div>
                  </label>
                ))}
              </div>
            </div>

            {/* Format Selection */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Export Format
              </label>
              <div className="flex space-x-4">
                <label className="flex items-center space-x-2">
                  <input
                    type="radio"
                    name="format"
                    value="csv"
                    checked={exportOptions.format === 'csv'}
                    onChange={(e) => setExportOptions(prev => ({ ...prev, format: e.target.value as any }))}
                    className="radio radio-primary"
                  />
                  <span>CSV (Excel compatible)</span>
                </label>
                <label className="flex items-center space-x-2">
                  <input
                    type="radio"
                    name="format"
                    value="json"
                    checked={exportOptions.format === 'json'}
                    onChange={(e) => setExportOptions(prev => ({ ...prev, format: e.target.value as any }))}
                    className="radio radio-primary"
                  />
                  <span>JSON (Raw data)</span>
                </label>
              </div>
            </div>

            {/* Date Range */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Date Range (Optional)
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Start Date</label>
                  <input
                    type="date"
                    value={exportOptions.startDate || ''}
                    onChange={(e) => setExportOptions(prev => ({ ...prev, startDate: e.target.value || undefined }))}
                    className="input input-bordered w-full"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">End Date</label>
                  <input
                    type="date"
                    value={exportOptions.endDate || ''}
                    onChange={(e) => setExportOptions(prev => ({ ...prev, endDate: e.target.value || undefined }))}
                    className="input input-bordered w-full"
                  />
                </div>
              </div>
              <p className="text-xs text-gray-500 mt-2">
                Leave empty to export all data
              </p>
            </div>

            {/* Export Button */}
            <button
              onClick={handleExport}
              disabled={isExporting}
              className="btn btn-primary flex items-center space-x-2"
            >
              <Download className="w-4 h-4" />
              <span>{isExporting ? 'Exporting...' : 'Export Data'}</span>
            </button>

            {/* Messages */}
            {(error || success) && (
              <div className="mt-6 space-y-4">
                {error && (
                  <div className="alert alert-error">
                    <span>{error}</span>
                    <button onClick={clearMessages} className="btn btn-sm btn-ghost ml-auto">×</button>
                  </div>
                )}
                {success && (
                  <div className="alert alert-success">
                    <span>{success}</span>
                    <button onClick={clearMessages} className="btn btn-sm btn-ghost ml-auto">×</button>
                  </div>
                )}
              </div>
            )}

            {/* Export Info */}
            <div className="mt-6 p-4 bg-blue-50 rounded-lg">
              <h4 className="font-medium text-blue-800 mb-2">Export Information</h4>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>• CSV files can be opened in Excel or Google Sheets</li>
                <li>• JSON files contain raw data for technical use</li>
                <li>• Date ranges apply to time-based data (logs, measurements)</li>
                <li>• All exports include your personal data only</li>
              </ul>
            </div>
          </div>
        )}

        {/* Backup Tab */}
        {activeTab === 'backup' && (
          <BackupManager />
        )}
      </div>
    </div>
  );
}