import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { Heart, LogOut, Upload, Activity, FileText, Calendar, Plus } from 'lucide-react';
import UploadReport from './UploadReport';
import AddVitals from './AddVitals';
import ReportsList from './ReportsList';
import VitalsList from './VitalsList';

type Tab = 'reports' | 'vitals';

export default function Dashboard() {
  const { user, signOut } = useAuth();
  const [showUpload, setShowUpload] = useState(false);
  const [showAddVitals, setShowAddVitals] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>('reports');
  const [profile, setProfile] = useState<any>(null);

  useEffect(() => {
    loadProfile();
  }, [user]);

  const loadProfile = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle();

    setProfile(data);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 bg-emerald-600 rounded-xl">
                <Heart className="w-6 h-6 text-white" fill="white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">HealthMate</h1>
                {profile && <p className="text-xs text-gray-600">{profile.full_name}</p>}
              </div>
            </div>

            <button
              onClick={() => signOut()}
              className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center mb-8">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-1">Medical Records</h2>
            <p className="text-gray-600">Track your health journey in one place</p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setShowAddVitals(true)}
              className="flex items-center gap-2 px-4 py-2.5 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors shadow-md hover:shadow-lg"
            >
              <Activity className="w-4 h-4" />
              <span>Add Vitals</span>
            </button>
            <button
              onClick={() => setShowUpload(true)}
              className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors shadow-md hover:shadow-lg"
            >
              <Upload className="w-4 h-4" />
              <span>Upload Report</span>
            </button>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md border border-gray-200 mb-6">
          <div className="flex border-b border-gray-200">
            <button
              onClick={() => setActiveTab('reports')}
              className={`flex-1 flex items-center justify-center gap-2 px-6 py-4 font-medium transition-colors ${
                activeTab === 'reports'
                  ? 'text-emerald-600 border-b-2 border-emerald-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <FileText className="w-5 h-5" />
              <span>Reports</span>
            </button>
            <button
              onClick={() => setActiveTab('vitals')}
              className={`flex-1 flex items-center justify-center gap-2 px-6 py-4 font-medium transition-colors ${
                activeTab === 'vitals'
                  ? 'text-emerald-600 border-b-2 border-emerald-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Activity className="w-5 h-5" />
              <span>Vitals</span>
            </button>
          </div>

          <div className="p-6">
            {activeTab === 'reports' ? (
              <ReportsList onUploadClick={() => setShowUpload(true)} />
            ) : (
              <VitalsList onAddClick={() => setShowAddVitals(true)} />
            )}
          </div>
        </div>
      </main>

      {showUpload && (
        <UploadReport onClose={() => setShowUpload(false)} />
      )}

      {showAddVitals && (
        <AddVitals onClose={() => setShowAddVitals(false)} />
      )}
    </div>
  );
}
