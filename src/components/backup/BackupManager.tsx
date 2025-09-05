'use client';

import React, { useState } from 'react';
import { Download, Upload, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';

interface BackupResults {
  restored: {
    foodLogs: number;
    exerciseLogs: number;
    weightLogs: number;
    bodyMeasurements: number;
    progressGoals: number;
    dailyLogs: number;
    foodFavorites: number;
  };
  errors: string[];
}

interface BackupManagerProps {
  className?: string;
}

export default function BackupManager({ className = '' }: BackupManagerProps) {
  const [isCreatingBackup, setIsCreatingBackup] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const [restoreResults, setRestoreResults] = useState<BackupResults | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [includeUserData, setIncludeUserData] = useState(true);
  const [includeMasterData, setIncludeMasterData] = useState(false);

  const createBackup = async () => {
    setIsCreatingBackup(true);
    setError(null);
    setSuccess(null);

    try {
      const params = new URLSearchParams({
        includeUserData: includeUserData.toString(),
        includeMasterData: includeMasterData.toString(),
      });

      const response = await fetch(`/api/backup?${params}`);
      
      if (!response.ok) {
        throw new Error('Failed to create backup');
      }

      // Get the filename from the response headers
      const contentDisposition = response.headers.get('Content-Disposition');
      const filenameMatch = contentDisposition?.match(/filename="(.+)"/);
      const filename = filenameMatch ? filenameMatch[1] : 'backup.json';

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

      setSuccess('Backup created and downloaded successfully!');
    } catch (error) {
      console.error('Backup creation error:', error);
      setError('Failed to create backup. Please try again.');
    } finally {
      setIsCreatingBackup(false);
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsRestoring(true);
    setError(null);
    setSuccess(null);
    setRestoreResults(null);

    try {
      const text = await file.text();
      const backupData = JSON.parse(text);

      const response = await fetch('/api/backup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(backupData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to restore backup');
      }

      const result = await response.json();
      setRestoreResults(result.results);
      setSuccess('Backup restored successfully!');
    } catch (error) {
      console.error('Backup restore error:', error);
      if (error instanceof SyntaxError) {
        setError('Invalid backup file format. Please select a valid backup file.');
      } else {
        setError(error instanceof Error ? error.message : 'Failed to restore backup. Please try again.');
      }
    } finally {
      setIsRestoring(false);
      // Reset file input
      event.target.value = '';
    }
  };

  const clearMessages = () => {
    setError(null);
    setSuccess(null);
    setRestoreResults(null);
  };

  return (
    <div className={`bg-white rounded-lg shadow-md p-6 ${className}`}>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Data Backup & Restore</h2>
      
      {/* Backup Section */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold text-gray-700 mb-4">Create Backup</h3>
        
        {/* Backup Options */}
        <div className="space-y-3 mb-4">
          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={includeUserData}
              onChange={(e) => setIncludeUserData(e.target.checked)}
              className="checkbox checkbox-primary"
            />
            <span className="text-sm text-gray-600">
              Include personal data (logs, measurements, goals)
            </span>
          </label>
          
          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={includeMasterData}
              onChange={(e) => setIncludeMasterData(e.target.checked)}
              className="checkbox checkbox-primary"
            />
            <span className="text-sm text-gray-600">
              Include master data (food & exercise database)
            </span>
          </label>
        </div>
        
        <button
          onClick={createBackup}
          disabled={isCreatingBackup || (!includeUserData && !includeMasterData)}
          className="btn btn-primary flex items-center space-x-2"
        >
          {isCreatingBackup ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Download className="w-4 h-4" />
          )}
          <span>{isCreatingBackup ? 'Creating Backup...' : 'Download Backup'}</span>
        </button>
        
        {(!includeUserData && !includeMasterData) && (
          <p className="text-sm text-orange-600 mt-2">
            Please select at least one backup option.
          </p>
        )}
      </div>
      
      {/* Restore Section */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-700 mb-4">Restore from Backup</h3>
        
        <div className="space-y-4">
          <div className="alert alert-warning">
            <AlertCircle className="w-4 h-4" />
            <span className="text-sm">
              Restoring will add data from the backup to your current data. Existing data will not be deleted.
            </span>
          </div>
          
          <div className="flex items-center space-x-4">
            <input
              type="file"
              accept=".json"
              onChange={handleFileUpload}
              disabled={isRestoring}
              className="file-input file-input-bordered file-input-primary w-full max-w-xs"
            />
            
            {isRestoring && (
              <div className="flex items-center space-x-2 text-blue-600">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span className="text-sm">Restoring...</span>
              </div>
            )}
          </div>
        </div>
      </div>
      
      {/* Messages */}
      {(error || success || restoreResults) && (
        <div className="space-y-4">
          {error && (
            <div className="alert alert-error">
              <AlertCircle className="w-4 h-4" />
              <span>{error}</span>
              <button
                onClick={clearMessages}
                className="btn btn-sm btn-ghost ml-auto"
              >
                ×
              </button>
            </div>
          )}
          
          {success && (
            <div className="alert alert-success">
              <CheckCircle className="w-4 h-4" />
              <span>{success}</span>
              <button
                onClick={clearMessages}
                className="btn btn-sm btn-ghost ml-auto"
              >
                ×
              </button>
            </div>
          )}
          
          {restoreResults && (
            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="font-semibold text-gray-700 mb-3">Restore Results</h4>
              
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">
                    {restoreResults.restored.foodLogs}
                  </div>
                  <div className="text-sm text-gray-600">Food Logs</div>
                </div>
                
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">
                    {restoreResults.restored.exerciseLogs}
                  </div>
                  <div className="text-sm text-gray-600">Exercise Logs</div>
                </div>
                
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">
                    {restoreResults.restored.weightLogs}
                  </div>
                  <div className="text-sm text-gray-600">Weight Logs</div>
                </div>
                
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">
                    {restoreResults.restored.bodyMeasurements}
                  </div>
                  <div className="text-sm text-gray-600">Measurements</div>
                </div>
                
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">
                    {restoreResults.restored.progressGoals}
                  </div>
                  <div className="text-sm text-gray-600">Goals</div>
                </div>
                
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">
                    {restoreResults.restored.foodFavorites}
                  </div>
                  <div className="text-sm text-gray-600">Favorites</div>
                </div>
              </div>
              
              {restoreResults.errors.length > 0 && (
                <div>
                  <h5 className="font-medium text-red-600 mb-2">Errors:</h5>
                  <ul className="text-sm text-red-600 space-y-1">
                    {restoreResults.errors.map((error, index) => (
                      <li key={index}>• {error}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      )}
      
      {/* Help Text */}
      <div className="mt-6 p-4 bg-blue-50 rounded-lg">
        <h4 className="font-medium text-blue-800 mb-2">Backup Information</h4>
        <ul className="text-sm text-blue-700 space-y-1">
          <li>• Backups are downloaded as JSON files to your device</li>
          <li>• Personal data includes your logs, measurements, and goals</li>
          <li>• Master data includes the food and exercise database</li>
          <li>• Restore will add data without deleting existing records</li>
          <li>• Keep your backup files safe and secure</li>
        </ul>
      </div>
    </div>
  );
}