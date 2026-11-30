import React, { useState } from 'react';
import { RefreshCw, Save, WifiOff } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useApp } from '@/context/AppContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label, Select } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { INDIAN_STATES, LANGUAGES } from '@/utils/helpers';

export const SettingsPage: React.FC = () => {
  const { state, updateCurrentUserProfile, toggleOfflineMode, resetDemoData } = useApp();
  const user = state.currentUser;
  if (!user) return null;

  const [fullName, setFullName] = useState(user.fullName);
  const [mobile, setMobile] = useState(user.mobile);
  const [stateVal, setStateVal] = useState(user.state);
  const [district, setDistrict] = useState(user.district);
  const [language, setLanguage] = useState(user.preferredLanguage);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateCurrentUserProfile({
      fullName,
      mobile,
      state: stateVal,
      district,
      preferredLanguage: language,
    });
  };

  return (
    <DashboardLayout title="Account & Platform Settings" subtitle="Manage regional language, contact details, and offline preferences">
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>Profile &amp; Language Preferences</CardTitle>
            <CardDescription>Changes are saved locally in your browser session</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <Label>Full Name</Label>
                <Input value={fullName} onChange={(e) => setFullName(e.target.value)} />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label>Mobile Number</Label>
                  <Input value={mobile} onChange={(e) => setMobile(e.target.value)} />
                </div>
                <div>
                  <Label>Preferred Language</Label>
                  <Select value={language} onChange={(e) => setLanguage(e.target.value)}>
                    {LANGUAGES.map((l) => (
                      <option key={l} value={l}>{l}</option>
                    ))}
                  </Select>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label>State</Label>
                  <Select value={stateVal} onChange={(e) => setStateVal(e.target.value)}>
                    {INDIAN_STATES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </Select>
                </div>
                <div>
                  <Label>District</Label>
                  <Input value={district} onChange={(e) => setDistrict(e.target.value)} />
                </div>
              </div>
              <Button type="submit" variant="secondary">
                <Save className="h-4 w-4" />
                Save Preferences
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Offline &amp; Demo Data Controls</CardTitle>
            <CardDescription>Test offline field workflows or restore initial demo data</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="font-bold text-[#142B4A]">Offline Mode Simulation</p>
              <p className="mt-1 text-xs text-slate-600">
                Toggle simulated offline mode to queue local drafts in browser storage before syncing.
              </p>
              <Button
                variant={state.offlineMode ? 'accent' : 'outline'}
                size="sm"
                className="mt-3"
                onClick={() => toggleOfflineMode()}
              >
                <WifiOff className="h-4 w-4" />
                {state.offlineMode ? 'Disable Offline Simulation' : 'Simulate Offline Mode'}
              </Button>
            </div>

            <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4">
              <p className="font-bold text-[#142B4A]">Reset Prototype Demo Data</p>
              <p className="mt-1 text-xs text-slate-600">
                Restores Ramesh Kumar, Anita Sharma, sample trades, and evaluations back to initial defaults.
              </p>
              <Button variant="outline" size="sm" className="mt-3" onClick={resetDemoData}>
                <RefreshCw className="h-4 w-4" />
                Reset Demo State
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};
