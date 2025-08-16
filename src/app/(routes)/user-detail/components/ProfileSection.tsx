import React, { Dispatch, SetStateAction } from "react";
import Link from "next/link";

export interface UserProfileShape {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  gender: "male" | "female" | "other";
}

export interface ProfileSectionProps<T extends UserProfileShape> {
  userProfile: T;
  isEditing: boolean;
  setIsEditing: (v: boolean | ((prev: boolean) => boolean)) => void;
  setUserProfile: Dispatch<SetStateAction<T>>;
  showToast: (msg: string, type?: "success" | "error" | "info") => void;
}

const Field = ({
  label,
  value,
  onChange,
  type = "text",
  editing,
}: {
  label: string;
  value: string;
  onChange?: (v: string) => void;
  type?: string;
  editing?: boolean;
}) => (
  <div>
    <label className="block text-sm font-semibold text-gray-900 mb-2">{label}</label>
    {editing ? (
      <input
        type={type}
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        className="w-full border-2 border-gray-200 rounded-lg px-4 py-3 focus:outline-none focus:border-primary"
      />
    ) : (
      <div className="w-full border-2 border-gray-100 rounded-lg px-4 py-3 bg-gray-50 text-gray-900">
        {value}
      </div>
    )}
  </div>
);

export function ProfileSection<T extends UserProfileShape>({
  userProfile,
  isEditing,
  setIsEditing,
  setUserProfile,
  showToast,
}: ProfileSectionProps<T>) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl sm:text-2xl font-bold text-black">Personal Info</h2>
        <div className="flex items-center gap-3">
          <Link
            href="/user-detail"
            className="px-4 py-2 border-2 border-gray-300 rounded-lg hover:border-gray-400"
          >
            View full profile
          </Link>
          <button
            onClick={() => setIsEditing((prev) => !prev)}
            className="px-4 py-2 border-2 border-primary text-primary font-semibold rounded-lg hover:bg-primary hover:text-black"
          >
            <i className={`fas ${isEditing ? "fa-times" : "fa-edit"} mr-2`} />
            {isEditing ? "Cancel" : "Edit"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Field
          label="First Name"
          value={userProfile.firstName}
          editing={isEditing}
          onChange={(v) => setUserProfile((prev: T) => ({ ...prev, firstName: v }))}
        />
        <Field
          label="Last Name"
          value={userProfile.lastName}
          editing={isEditing}
          onChange={(v) => setUserProfile((prev: T) => ({ ...prev, lastName: v }))}
        />
        <Field
          label="Email"
          value={userProfile.email}
          editing={isEditing}
          onChange={(v) => setUserProfile((prev: T) => ({ ...prev, email: v }))}
          type="email"
        />
        <Field
          label="Phone"
          value={userProfile.phone}
          editing={isEditing}
          onChange={(v) => setUserProfile((prev: T) => ({ ...prev, phone: v }))}
          type="tel"
        />
        <Field
          label="Date of Birth"
          value={
            isEditing ? userProfile.dateOfBirth : new Date(userProfile.dateOfBirth).toLocaleDateString()
          }
          editing={isEditing}
          onChange={(v) => setUserProfile((prev: T) => ({ ...prev, dateOfBirth: v }))}
          type={isEditing ? "date" : "text"}
        />
        <div>
          <label className="block text-sm font-semibold text-gray-900 mb-2">Gender</label>
          {isEditing ? (
            <select
              value={userProfile.gender}
              onChange={(e) =>
                setUserProfile((prev: T) => ({
                  ...prev,
                  gender: e.target.value as "male" | "female" | "other",
                }))
              }
              className="w-full border-2 border-gray-200 rounded-lg px-4 py-3 focus:outline-none focus:border-primary"
            >
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          ) : (
            <div className="w-full border-2 border-gray-100 rounded-lg px-4 py-3 bg-gray-50 text-gray-900 capitalize">
              {userProfile.gender}
            </div>
          )}
        </div>
      </div>

      {isEditing && (
        <div className="flex justify-end gap-3">
          <button
            onClick={() => setIsEditing(false)}
            className="px-5 py-3 border-2 border-gray-300 rounded-lg hover:border-gray-400"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              setIsEditing(false);
              showToast("Profile updated successfully", "success");
            }}
            className="px-5 py-3 bg-primary text-black font-semibold rounded-lg hover:opacity-90"
          >
            <i className="fas fa-save mr-2" />
            Save
          </button>
        </div>
      )}
    </div>
  );
}

export default ProfileSection;
