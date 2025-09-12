import React from 'react';
import UserHeader from './UserHeader';
import { userModel } from '../../Types/userInterface';

interface UserProps {
  id:string;
  client:userModel
  info:string // Replace 'any' with the appropriate type if available
}

const UserTransaction: React.FC<UserProps> = ({ id, info, client }) => {
  return (
    <div>
      <UserHeader  id={id} info={info}/>
    </div>
  );
}

export default UserTransaction;