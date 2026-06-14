import { useEffect, useState } from 'react';
import { api } from '../api';

interface Profile {
  id: string;
  name: string;
  email: string;
}

export const ProfilePage = () => {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [name, setName] = useState('');

  useEffect(() => {
    api.get('/profile').then((response) => {
      setProfile(response.data);
      setName(response.data.name);
    });
  }, []);

  const updateProfile = async () => {
    const { data } = await api.put('/profile', { name });
    setProfile(data);
  };

  return (
    <div className="rounded-xl bg-white p-6 shadow-sm">
      <h1 className="text-2xl font-bold">Profile Management</h1>
      <div className="mt-6 max-w-md space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium">Email</label>
          <input value={profile?.email ?? ''} disabled className="w-full rounded-md border border-slate-300 bg-slate-100 px-3 py-2" />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Full Name</label>
          <input value={name} onChange={(event) => setName(event.target.value)} className="w-full rounded-md border border-slate-300 px-3 py-2" />
        </div>
        <button type="button" onClick={updateProfile} className="rounded-md bg-indigo-600 px-4 py-2 text-white">Save Changes</button>
      </div>
    </div>
  );
};
