import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Camera, MapPin, Calendar, Star, Edit3, Plus, Trash2, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';
import { dbHelpers } from '../lib/supabase';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';

interface UserProfile {
  id: string;
  name: string;
  email: string;
  bio: string;
  skills_offered: string[];
  skills_wanted: string[];
  availability: string;
  profile_img?: string;
  created_at: string;
}

interface UserSkill {
  id: string;
  title: string;
  description: string;
  type: 'offer' | 'request';
  category: string;
  level: string;
  created_at: string;
}

export function ProfilePage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [userSkills, setUserSkills] = useState<UserSkill[]>([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isFirstTime, setIsFirstTime] = useState(false);
  const [editForm, setEditForm] = useState({
    name: '',
    bio: '',
    skills_offered: [] as string[],
    skills_wanted: [] as string[],
    availability: '',
  });

  useEffect(() => {
    if (user) {
      loadProfile();
      loadUserSkills();
    }
  }, [user]);

  const loadProfile = async () => {
    try {
      const { data, error } = await dbHelpers.getProfile(user!.id);
      if (data === null) {
        // Profile doesn't exist, show setup form
        setIsFirstTime(true);
        setIsEditing(true);
        setEditForm({
          name: user!.email?.split('@')[0] || '',
          bio: '',
          skills_offered: [],
          skills_wanted: [],
          availability: 'flexible',
        });
      } else if (error) {
        console.error('Error loading profile:', error);
        toast.error('Failed to load profile');
      } else if (data) {
        setProfile(data);
        setEditForm({
          name: data.name,
          bio: data.bio,
          skills_offered: data.skills_offered || [],
          skills_wanted: data.skills_wanted || [],
          availability: data.availability,
        });
      }
    } catch (error) {
      console.error('Error loading profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadUserSkills = async () => {
    try {
      const { data } = await dbHelpers.getUserSkills(user!.id);
      if (data) {
        setUserSkills(data);
      }
    } catch (error) {
      console.error('Error loading user skills:', error);
    }
  };

  const handleSaveProfile = async () => {
    try {
      const profileData = {
        id: user!.id,
        email: user!.email,
        ...editForm,
      };

      if (isFirstTime) {
        const { error } = await dbHelpers.createProfile(profileData);
        if (error) throw error;
        toast.success('Profile created successfully!');
      } else {
        const { error } = await dbHelpers.updateProfile(user!.id, editForm);
        if (error) throw error;
        toast.success('Profile updated successfully!');
      }

      setIsFirstTime(false);
      setIsEditing(false);
      loadProfile();
    } catch (error: any) {
      toast.error(error.message || 'Failed to save profile');
    }
  };

  const handleAddSkill = (type: 'offered' | 'wanted', skill: string) => {
    if (!skill.trim()) return;
    
    setEditForm(prev => ({
      ...prev,
      [type === 'offered' ? 'skills_offered' : 'skills_wanted']: [
        ...(type === 'offered' ? prev.skills_offered : prev.skills_wanted),
        skill.trim(),
      ],
    }));
  };

  const handleRemoveSkill = (type: 'offered' | 'wanted', index: number) => {
    setEditForm(prev => ({
      ...prev,
      [type === 'offered' ? 'skills_offered' : 'skills_wanted']: 
        (type === 'offered' ? prev.skills_offered : prev.skills_wanted).filter((_, i) => i !== index),
    }));
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-20 bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-20 bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {isEditing ? (
          <Card className="p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              {isFirstTime ? 'Complete Your Profile' : 'Edit Profile'}
            </h2>
            
            <div className="space-y-6">
              <Input
                label="Full Name"
                value={editForm.name}
                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                placeholder="Enter your full name"
              />

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Bio</label>
                <textarea
                  value={editForm.bio}
                  onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
                  placeholder="Tell us about yourself, your background, and what you're passionate about..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none h-32"
                />
              </div>

              <SkillEditor
                title="Skills I Can Offer"
                skills={editForm.skills_offered}
                onAdd={(skill) => handleAddSkill('offered', skill)}
                onRemove={(index) => handleRemoveSkill('offered', index)}
              />

              <SkillEditor
                title="Skills I Want to Learn"
                skills={editForm.skills_wanted}
                onAdd={(skill) => handleAddSkill('wanted', skill)}
                onRemove={(index) => handleRemoveSkill('wanted', index)}
              />

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Availability</label>
                <select
                  value={editForm.availability}
                  onChange={(e) => setEditForm({ ...editForm, availability: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="flexible">Flexible</option>
                  <option value="weekdays">Weekdays Only</option>
                  <option value="weekends">Weekends Only</option>
                  <option value="evenings">Evenings Only</option>
                </select>
              </div>

              <div className="flex space-x-4">
                <Button onClick={handleSaveProfile}>
                  {isFirstTime ? 'Create Profile' : 'Save Changes'}
                </Button>
                {!isFirstTime && (
                  <Button variant="outline" onClick={() => setIsEditing(false)}>
                    Cancel
                  </Button>
                )}
              </div>
            </div>
          </Card>
        ) : (
          <>
            {/* Profile Header */}
            <Card className="p-8 mb-8">
              <div className="flex flex-col md:flex-row items-start md:items-center space-y-4 md:space-y-0 md:space-x-6">
                <div className="relative">
                  <div className="w-24 h-24 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                    {profile?.name?.[0] || user?.email?.[0] || 'U'}
                  </div>
                  <button className="absolute -bottom-2 -right-2 p-2 bg-white rounded-full border border-gray-300 hover:bg-gray-50">
                    <Camera className="w-4 h-4 text-gray-600" />
                  </button>
                </div>

                <div className="flex-1">
                  <h1 className="text-3xl font-bold text-gray-900">{profile?.name || 'User'}</h1>
                  <p className="text-gray-600 mb-4">{profile?.bio || 'No bio added yet.'}</p>
                  
                  <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
                    <div className="flex items-center">
                      <Calendar className="w-4 h-4 mr-1" />
                      <span>Joined {profile ? new Date(profile.created_at).toLocaleDateString() : 'Recently'}</span>
                    </div>
                    <div className="flex items-center">
                      <Star className="w-4 h-4 mr-1" />
                      <span>4.8 rating</span>
                    </div>
                  </div>
                </div>

                <Button onClick={() => setIsEditing(true)} className="flex items-center space-x-2">
                  <Edit3 className="w-4 h-4" />
                  <span>Edit Profile</span>
                </Button>
              </div>
            </Card>

            {/* Skills Overview */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
              <Card className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Skills I Offer</h3>
                <div className="flex flex-wrap gap-2">
                  {profile?.skills_offered?.map((skill, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
                    >
                      {skill}
                    </span>
                  )) || <p className="text-gray-500">No skills added yet.</p>}
                </div>
              </Card>

              <Card className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Skills I Want</h3>
                <div className="flex flex-wrap gap-2">
                  {profile?.skills_wanted?.map((skill, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm"
                    >
                      {skill}
                    </span>
                  )) || <p className="text-gray-500">No skills added yet.</p>}
                </div>
              </Card>
            </div>

            {/* Posted Skills */}
            <Card className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900">My Posted Skills</h3>
                <Button size="sm" className="flex items-center space-x-2">
                  <Plus className="w-4 h-4" />
                  <span>Post New Skill</span>
                </Button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {userSkills.map((skill) => (
                  <div
                    key={skill.id}
                    className="p-4 border border-gray-200 rounded-xl hover:border-blue-300 transition-colors"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        skill.type === 'offer' 
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-green-100 text-green-800'
                      }`}>
                        {skill.type === 'offer' ? 'Offering' : 'Seeking'}
                      </span>
                      <button className="text-gray-400 hover:text-red-600">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <h4 className="font-medium text-gray-900 mb-1">{skill.title}</h4>
                    <p className="text-sm text-gray-600 mb-2">{skill.description}</p>
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <span>{skill.category}</span>
                      <span>{new Date(skill.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))}
                {userSkills.length === 0 && (
                  <div className="col-span-full text-center py-8">
                    <p className="text-gray-500">No skills posted yet.</p>
                  </div>
                )}
              </div>
            </Card>
          </>
        )}
      </div>
    </div>
  );
}

function SkillEditor({ 
  title, 
  skills, 
  onAdd, 
  onRemove 
}: { 
  title: string;
  skills: string[];
  onAdd: (skill: string) => void;
  onRemove: (index: number) => void;
}) {
  const [newSkill, setNewSkill] = useState('');

  const handleAdd = () => {
    if (newSkill.trim()) {
      onAdd(newSkill);
      setNewSkill('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAdd();
    }
  };
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">{title}</label>
      <div className="flex flex-wrap gap-2 mb-3">
        {skills.map((skill, index) => (
          <span
            key={index}
            className="inline-flex items-center px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-sm"
          >
            {skill}
            <button
              type="button"
              onClick={() => onRemove(index)}
              className="ml-2 text-gray-500 hover:text-red-600"
            >
              <X className="w-3 h-3" />
            </button>
          </span>
        ))}
      </div>
      <div className="flex space-x-2">
        <Input
          value={newSkill}
          onChange={(e) => setNewSkill(e.target.value)}
          placeholder="Add a skill..."
          onKeyPress={handleKeyPress}
        />
        <Button type="button" onClick={handleAdd} size="sm">
          <Plus className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}