import React from 'react';
import { Link } from 'react-router-dom';

interface UserProps {
  id: string; // Use lowercase 'string'
  info: string;
}

const UserHeader: React.FC<UserProps> = ({ id, info }) => {
  return (
    <div>
      <div className="flex gap-5 md:gap-20 flex-wrap justify-start md:justify-center ml-7 md:ml-0 py-[1rem] text-primary">
                <Link to={`/dashboard/users/${id}/profile`}>
                <p className={`cursor-pointer text-sm md:text-lg capitalize font-bold ${info=== "profile" ? "text-primary-dark underline" : "text-primary"} ` }>Profile</p>
                </Link>
                <Link to={`/dashboard/users/${id}/wallet`}>
                <p className={`cursor-pointer text-sm md:text-lg capitalize font-bold ${info=== "wallet" ? "text-primary-dark underline" : "text-primary"} ` }>Wallet</p>
                </Link>

                <Link to={`/dashboard/users/${id}/channel`}>
                <p className={`cursor-pointer text-sm md:text-lg capitalize font-bold ${info=== "channel" ? "text-primary-dark underline" : "text-primary"} ` }>Channel</p>
                </Link>

                <Link to={`/dashboard/users/${id}/logs`}>
                <p className={`cursor-pointer text-sm md:text-lg capitalize font-bold ${info=== "logs" ? "text-primary-dark underline" : "text-primary"} ` }>Logs</p>
                </Link>

                <Link to={`/dashboard/users/${id}/fund`}>
                <p className={`cursor-pointer text-sm md:text-lg capitalize font-bold ${info=== "fund" ? "text-primary-dark underline" : "text-primary"} ` }>Fund Account</p>
                </Link>

                <Link to={`/dashboard/users/${id}/transaction`}>
                <p className={`cursor-pointer text-sm md:text-lg capitalize font-bold ${info=== "transaction" ? "text-primary-dark underline" : "text-primary"} ` }>Transactions</p>
                </Link>

             
        
            </div>
    </div>
  );
};

export default UserHeader;
