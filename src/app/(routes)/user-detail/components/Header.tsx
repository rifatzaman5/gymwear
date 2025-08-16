import React from "react";
import Image from "next/image";

export interface HeaderProps {
  userProfile: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    totalOrders: number;
    totalSpent: number;
    loyaltyPoints: number;
    profileImage: string;
  };
}

export const Header: React.FC<HeaderProps> = ({ userProfile }) => {
  return (
    <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between mb-8">
      <div className="flex items-start gap-5 w-full">
        <div className="relative shrink-0">
          <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden border-4 border-primary">
            <Image
              src={userProfile.profileImage}
              alt="Profile"
              width={96}
              height={96}
              className="w-full h-full object-cover"
            />
          </div>
        </div>
        <div className="flex-1">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-black">
            {userProfile.firstName} {userProfile.lastName}
          </h1>
          <div className="flex flex-wrap items-center gap-4 mt-2 text-gray-600">
            <span className="flex items-center">
              <i className="fas fa-envelope mr-2" />
              {userProfile.email}
            </span>
            <span className="hidden sm:block w-1 h-1 bg-gray-300 rounded-full" />
            <span className="flex items-center">
              <i className="fas fa-phone mr-2" />
              {userProfile.phone}
            </span>
          </div>

          <div className="flex gap-6 mt-4">
            <div className="text-center">
              <div className="text-xl sm:text-2xl font-bold text-black">
                {userProfile.totalOrders}
              </div>
              <div className="text-xs text-gray-500">Orders</div>
            </div>
            <div className="text-center">
              <div className="text-xl sm:text-2xl font-bold text-black">
                Rs {userProfile.totalSpent.toLocaleString()}
              </div>
              <div className="text-xs text-gray-500">Total Spent</div>
            </div>
            <div className="text-center">
              <div className="text-xl sm:text-2xl font-bold text-primary">
                {userProfile.loyaltyPoints}
              </div>
              <div className="text-xs text-gray-500">Points</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Header;
