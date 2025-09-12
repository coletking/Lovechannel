
import { useNavigate } from 'react-router-dom';
import { userModel } from '../../Types/userInterface';
import Button from '../../utils/Button';
import ServiceHistory from '../Component/ServiceHistory';
interface props {
    userid: userModel;
  }
function MainMarketPlace({userid}:props) {
    const navigate = useNavigate()
  return (

    <div>
        <div className="flex justify-end ">
        <Button onClick={()=>navigate(`/dashboard/e-market/new_item/${userid.id}`)} text='New' className='mt-4'/>
        </div>
        <div className="">
          <ServiceHistory user_id={userid as userModel} /> 
        </div>
    </div>
  )
}

export default MainMarketPlace