import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { Activity, Calendar, Heart, Droplet, Weight, Thermometer, Plus } from 'lucide-react';

interface Vital {
  id: string;
  vital_date: string;
  blood_pressure_systolic: number | null;
  blood_pressure_diastolic: number | null;
  blood_sugar: number | null;
  weight: number | null;
  temperature: number | null;
  heart_rate: number | null;
  notes: string | null;
  created_at: string;
}

interface VitalsListProps {
  onAddClick: () => void;
}

export default function VitalsList({ onAddClick }: VitalsListProps) {
  const { user } = useAuth();
  const [vitals, setVitals] = useState<Vital[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadVitals();
  }, [user]);

  const loadVitals = async () => {
    if (!user) return;

    setLoading(true);
    const { data, error } = await supabase
      .from('manual_vitals')
      .select('*')
      .eq('user_id', user.id)
      .order('vital_date', { ascending: false });

    if (!error && data) {
      setVitals(data);
    }
    setLoading(false);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-teal-600 border-t-transparent"></div>
      </div>
    );
  }

  if (vitals.length === 0) {
    return (
      <div className="text-center py-12">
        <Activity className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No vitals recorded</h3>
        <p className="text-gray-600 mb-6">Track your health metrics manually</p>
        <button
          onClick={onAddClick}
          className="inline-flex items-center gap-2 px-6 py-3 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors shadow-md"
        >
          <Plus className="w-5 h-5" />
          Add Vitals
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {vitals.map((vital) => (
        <div
          key={vital.id}
          className="border border-gray-200 rounded-lg p-4 bg-white hover:shadow-md transition-shadow"
        >
          <div className="flex items-center gap-2 mb-3">
            <Calendar className="w-5 h-5 text-teal-600" />
            <span className="font-semibold text-gray-900">{formatDate(vital.vital_date)}</span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {vital.blood_pressure_systolic && vital.blood_pressure_diastolic && (
              <div className="flex items-center gap-2 px-3 py-2 bg-red-50 rounded-lg">
                <Heart className="w-4 h-4 text-red-600 flex-shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs text-red-600 font-medium">Blood Pressure</p>
                  <p className="text-sm font-semibold text-gray-900 truncate">
                    {vital.blood_pressure_systolic}/{vital.blood_pressure_diastolic} mmHg
                  </p>
                </div>
              </div>
            )}

            {vital.blood_sugar && (
              <div className="flex items-center gap-2 px-3 py-2 bg-blue-50 rounded-lg">
                <Droplet className="w-4 h-4 text-blue-600 flex-shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs text-blue-600 font-medium">Blood Sugar</p>
                  <p className="text-sm font-semibold text-gray-900 truncate">
                    {vital.blood_sugar} mg/dL
                  </p>
                </div>
              </div>
            )}

            {vital.weight && (
              <div className="flex items-center gap-2 px-3 py-2 bg-green-50 rounded-lg">
                <Weight className="w-4 h-4 text-green-600 flex-shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs text-green-600 font-medium">Weight</p>
                  <p className="text-sm font-semibold text-gray-900 truncate">
                    {vital.weight} kg
                  </p>
                </div>
              </div>
            )}

            {vital.temperature && (
              <div className="flex items-center gap-2 px-3 py-2 bg-orange-50 rounded-lg">
                <Thermometer className="w-4 h-4 text-orange-600 flex-shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs text-orange-600 font-medium">Temperature</p>
                  <p className="text-sm font-semibold text-gray-900 truncate">
                    {vital.temperature}°F
                  </p>
                </div>
              </div>
            )}

            {vital.heart_rate && (
              <div className="flex items-center gap-2 px-3 py-2 bg-pink-50 rounded-lg">
                <Activity className="w-4 h-4 text-pink-600 flex-shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs text-pink-600 font-medium">Heart Rate</p>
                  <p className="text-sm font-semibold text-gray-900 truncate">
                    {vital.heart_rate} bpm
                  </p>
                </div>
              </div>
            )}
          </div>

          {vital.notes && (
            <div className="mt-3 pt-3 border-t border-gray-200">
              <p className="text-sm text-gray-700">
                <span className="font-medium text-gray-900">Notes:</span> {vital.notes}
              </p>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
