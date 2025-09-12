import React, { useEffect, useState } from 'react';
import UserHeader from './UserHeader';
import { userModel } from '../../Types/userInterface';
import moment from 'moment';
import EngagementMetrics from './Engagement';
import Graph from './GraphData';
import Button from '../../utils/Button';
import { baseURL } from '../../firebase';
import axios from 'axios';
import { getCookies } from '../../FrontOffice/Services/getUser';
import { toast } from 'react-toastify';
import UserAvatar from '../../FrontOffice/Component/UserAvater';

interface UserProps {
  id: string;
  client: userModel;
  setClient: () => void;
  info: string; // Replace 'any' with the appropriate type if available
}

interface Metric {
  label: string;
  value: string;
  trend: string ;
}

const UserProfile: React.FC<UserProps> = ({ id, info, client,setClient }) => {
  const [metrics, setMetrics] = useState<Metric[]>([]);
  const [graphData, setGraphData] = useState<any>(null);
  const [loading, setloading] = useState(false)

  useEffect(() => {
    const fetchData = async () => {
      // Replace with your API endpoint
      // const response = await fetch('https://api.example.com/user/metrics');
      const data = {
        metrics: [
          { label: 'Total watch time', value: '3000 hours', trend: 'up' },
          { label: 'Average session duration', value: '4 hours', trend: 'up' },
          { label: 'Number of sessions', value: '200 times', trend: 'up' },
          { label: 'Likes', value: '3.67k', trend: 'up' },
          { label: 'Dislikes', value: '0', trend: 'down' },
          { label: 'Comments', value: '200 times', trend: 'up' },
          { label: 'Shares', value: '200 times', trend: 'up' },
        ],
        graph: {
          labels: ['January', 'February', 'March', 'April', 'May', 'June', 'July'],
          values: [65, 59, 80, 81, 56, 55, 40],
        },
      }; // await response.json();

      const metricsData: Metric[] = data.metrics.map((metric) => ({
        label: metric.label,
        value: metric.value,
        trend: metric.trend,
      }));

      const graphData = {
        labels: data.graph.labels,
        datasets: [
          {
            label: 'Engagement Over Time',
            data: data.graph.values,
            borderColor: 'rgba(75,192,192,1)',
            backgroundColor: 'rgba(75,192,192,0.2)',
          },
        ],
      };

      setMetrics(metricsData);
      setGraphData(graphData);
    };

    fetchData();
  }, []);

  

  const handleActivate = async () => {
    setloading(true)
    const token =  getCookies()
    try {
      const response = await axios.post(
        baseURL + "v1/user/account-status",
        {
          actionType: "active",
          userid:client.id
        },
        {
          headers: {
            "Content-Type": "application/json",
             "Authorization": `Bearer ${token}`
          },
        }
      );
      if(response.data.status){
        toast.success(response.data.message)
        setClient()
        setloading(false)
        return
      }
      toast.error(response.data.message)
     // Optionally handle response data here
    } catch (error:any) {
     toast.error(error.message)
    }
    setloading(false)
  };

  const handleSuspend = async () => {
    setloading(true)
    
    const token =  getCookies()

    try {
      const response = await axios.post(
        baseURL + "v1/user/account-status",
        {
          actionType: "suspend",
          userid:client.id
        },
        {
          headers: {
            "Content-Type": "application/json",
             "Authorization": `Bearer ${token}`
          },
        }
      );
      if(response.data.status){
        toast.success(response.data.message)
        setClient()
        setloading(false)
        return
      }
      toast.error(response.data.message)
 // Optionally handle response data here
    } catch (error:any) {
     toast.error(error.message)
    }
    setloading(false)
  };

  return (
    <div>
      <UserHeader id={id} info={info} />
      <div className="min-h-screen bg-gray-100 px-2 md:px-7 py-7">
        <div className="flex justify-center flex-wrap  gap-32 items-start">
          <div className="md:mb-8 ">
            <div className="rounded-full mb-4">
              {client && client.image ? (
                <img
                  src={client.image}
                  alt="User"
                  className="w-24 h-24 rounded-full border border-gray-300 cursor-pointer"
                  title="Hover for options"
                />
              ) : (
                <div className="w-24 h-24 rounded-full border text-[1.5rem] uppercase font-extrabold border-gray-300 bg-primary flex items-center justify-center text-white cursor-pointer">
                  <UserAvatar userdata={client}/>
                </div>
              )}
            </div>
            <p className="pb-4">
              <strong className="pr-4">User Id:</strong>{client?.id}
            </p>
            <p className="pb-4">
              <strong className="pr-4">Email:</strong> {client?.email}
            </p>
            <p className="pb-4">
              <strong className="pr-4">Signup date:</strong>{moment(client?.created).format("YYYY-MM-DD HH:mm")}
            </p>
            <p className="pb-4">
              <strong className="pr-4">Location:</strong>{client?.country} / {client?.state}
            </p>
            <p className="pb-4">
              <strong className="pr-4">Age:</strong>{client?.age}
            </p>


            <div className="">
                <Button isLoading={loading} onClick={client?.isActive ? handleSuspend : handleActivate} text={client?.isActive ? "Block User" : "Activate User"}/>
            </div>
          </div>
          <div className=''>
            <EngagementMetrics metrics={metrics} />
            {graphData && <Graph data={graphData} />}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
