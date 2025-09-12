import React, { useEffect, useState } from "react";
import Button from "../../utils/Button";
import AdvertFormModal from "./AdvertForm";
import { useAuth } from "../Services/AuthContext";
import { userModel, userwalletModel } from "../../Types/userInterface";
import { getUserWallet } from "../Services/channel";

interface TermsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const TermsModal: React.FC<TermsModalProps> = ({ isOpen, onClose }) => {
    const {user} =  useAuth()
    const [isAdvertFormOpen, setIsAdvertFormOpen] = useState(false); // State to manage AdvertForm visibility
    const [wallet, setwallet] =  useState<userwalletModel>()

    const getData = async()=>{
      const userWallet = await getUserWallet(user?.id as string)
      setwallet(userWallet)
    }
   
     useEffect(() => {
      getData()
    }, [])
    
    const handleAgree = () => {
      setIsAdvertFormOpen(true); // Open advert form modal
    };
  
    const handleCloseAdvertForm = () => {
      setIsAdvertFormOpen(false); // Close advert form modal
      onClose()
    };
  
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-gray-800 bg-opacity-75 flex justify-center items-center z-50">
    <div className="bg-white p-8 rounded-lg w-3/4 max-h-[90vh] overflow-y-auto">
      <h2 className="text-2xl font-bold mb-4">Terms and Conditions for Advertising</h2>
      <div className="text-sm text-gray-700">
        <p><strong>1. Introduction</strong></p>
        <p>By creating an advertisement, you agree to comply with these Terms and Conditions of Advertising ("Terms"). Please read them carefully. Failure to adhere to these Terms may result in the removal of your ads or suspension of your account.</p>
        
        <p><strong>2. Advert Content</strong></p>
        <p>All advertisements must comply with local and international laws, regulations, and standards, including the following requirements:</p>
        <ul className="list-disc list-inside pl-4">
          <li>Ads must not contain misleading, false, or deceptive information.</li>
          <li>Ads must not promote any illegal, harmful, or dangerous products or services.</li>
          <li>Ads promoting weapons, drugs, alcohol, or tobacco products are strictly prohibited.</li>
          <li>Ads that include hate speech, threats, harassment, or discrimination based on race, gender, religion, or sexual orientation are not permitted.</li>
          <li>Political ads must clearly disclose their sponsors and comply with all relevant election laws.</li>
        </ul>
        
        <p><strong>3. Approval Process</strong></p>
        <p>All ads are subject to review. The platform reserves the right to approve or reject any ad at its discretion. Ads may be rejected due to but not limited to:</p>
        <ul className="list-disc list-inside pl-4">
          <li>Violation of platform policies.</li>
          <li>Inaccurate or offensive content.</li>
          <li>Lack of compliance with applicable laws.</li>
        </ul>
        <p>Rejected ads can be re-submitted after making the necessary changes as instructed.</p>

        <p><strong>4. Advert Placement</strong></p>
        <p>The placement of your ad is determined by the platform's algorithm and available ad space. The platform does not guarantee any specific position or prominence for your ad.</p>

        <p><strong>5. Payment Terms</strong></p>
        <p>Advertisers must prepay for all ad campaigns. Ads will not run until the full payment is received. You will be billed based on the agreed pricing model (e.g., pay-per-click, pay-per-view, etc.). Any unauthorized transactions or refunds are subject to our payment policies.</p>

        <p><strong>6. Ad Duration and Budget</strong></p>
        <p>The duration of each ad campaign is determined at the time of purchase. Ads will stop running once the budget is exhausted unless additional funds are added. Advertisers are responsible for monitoring the performance and spend rate of their ads.</p>

        <p><strong>7. Liability and Indemnity</strong></p>
        <p>You assume full responsibility for your ads and any consequences that arise from them. The platform is not liable for any direct, indirect, or consequential losses related to your advertising. By placing an ad, you agree to indemnify and hold the platform harmless against all claims, damages, or losses arising from your advertisement.</p>

        <p><strong>8. Modifications and Termination</strong></p>
        <p>The platform reserves the right to modify these Terms at any time. In the event of significant changes, advertisers will be notified. If you do not agree to the modified Terms, you may discontinue your ad campaigns. The platform also reserves the right to terminate any ad or advertising account for violations of these Terms or for any reason deemed necessary.</p>

        <p><strong>9. Dispute Resolution</strong></p>
        <p>In the event of any dispute between the advertiser and the platform regarding the ad campaign, the platform will attempt to resolve the issue amicably. If a resolution cannot be reached, both parties agree to arbitration according to the governing laws of the platform's jurisdiction.</p>

        <p><strong>10. Governing Law</strong></p>
        <p>These Terms shall be governed by and construed in accordance with the laws of the platform's jurisdiction. Advertisers agree to submit to the exclusive jurisdiction of the courts in the platform's jurisdiction.</p>

        <div className="text-right mt-4">
        <Button className="bg-red-600" text="I Disagree" onClick={onClose} />
        <Button className="ml-5 bg-green-600" text="I Agree" onClick={handleAgree} />
        </div>
      </div>
      {isAdvertFormOpen && <AdvertFormModal isOpen={isAdvertFormOpen} onClose={handleCloseAdvertForm} getWallet={getData} userFullName={user as userModel} userWallet={wallet as userwalletModel} />}
    </div>
  </div>
  );
};

export default TermsModal;
