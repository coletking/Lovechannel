import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import Button from "../utils/Button";
import CreatGiftModal from "./CreateGiftModal";
import { useAuth } from "../FrontOffice/Services/AuthContext";
import { userModel } from "../Types/userInterface";
import { baseURL } from "../firebase";
import UpdateGiftModal from "./updateGift.";
import { getCookies } from "../FrontOffice/Services/getUser";

function GfitManagemernt() {
  const [gifts, setGifts] = useState<any[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedGift, setSelectedGift] = useState<any | null>(null);
  const { user } = useAuth();
  const [showEditModat, setshowEditModat] = useState(false);

  useEffect(() => {
    fetchGifts();
  }, []);

  const fetchGifts = async () => {
    try {
      const response = await axios.get(`${baseURL}v1/gifts`, {
        headers: {
          Authorization: `Bearer ${getCookies()}`,
        },
      });

      setGifts(response.data.data);
    } catch (error) {
      console.error("Error fetching gifts:", error);
    }
  };

  const handleCreateGift = () => {
    setShowCreateModal(true);
    setshowEditModat(false);
  };

  const handleEditGift = (gift: any) => {
    setSelectedGift(gift);
    setshowEditModat(true);
    setShowCreateModal(false);
  };

  const handleDeleteGift = async (giftId: string) => {
    try {
      await axios.delete(`${baseURL}v1/gifts/${giftId}`, {
        headers: {
          Authorization: `Bearer ${getCookies()}`,
        },
      });
      toast.success("Gift deleted successfully");
      fetchGifts();
    } catch (error) {
      console.error("Error deleting gift:", error);
      toast.error("Failed to delete gift");
    }
    fetchGifts()
  };

  return (
    <div>
      <CreatGiftModal
        isOpen={showCreateModal}
        onClose={() => {
          setShowCreateModal(false);
          setshowEditModat(false);
          setSelectedGift(null);
        }}
        gift={selectedGift}
        fetchGifts={fetchGifts}
      />
      {selectedGift && (
        <UpdateGiftModal
          isOpen={showEditModat}
          onClose={() => {
            setshowEditModat(false);
            setShowCreateModal(false);
            setSelectedGift(null);
          }}
          gift={selectedGift}
          fetchGifts={fetchGifts}
        />
      )}
      <div className="flex justify-between items-center mb-5 mt-5 ml-4">
        {user?.accountType === "super_admin" && (
          <Button onClick={handleCreateGift} text="Create Gift" />
        )}
      </div>

      <div className="relative overflow-x-auto w-full px-4">
        <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
          <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
            <tr>
              <th scope="col" className="px-6 py-3">
                S/N
              </th>
              <th scope="col" className="px-4 py-3">
                image
              </th>
              <th scope="col" className="px-4 py-3">
                Name
              </th>
              <th scope="col" className="px-4 py-3">
                Amount
              </th>
              <th scope="col" className="px-4 py-3">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {gifts.length === 0 ? (
              <tr>
                <td colSpan={4} className="text-center py-4">
                  No gifts available
                </td>
              </tr>
            ) : (
              gifts.map((gift, index) => (
                <tr key={gift.id} className="border">
                  <td className="px-4 py-3">{index + 1}</td>
                  <td className="px-4 py-3">
                    <img
                      src={gift.imageUrl}
                      alt={gift.name}
                      className="w-16 h-16 object-cover"
                    />
                  </td>
                  <td className="px-4 py-3">{gift && gift.name}</td>
                  <td className="px-4 py-3">{gift && gift.amount}</td>
                  <td className="px-4 py-3">
                    <Button
                      onClick={() => handleEditGift(gift)}
                      text="Edit"
                      className="mr-5"
                    />
                    <Button
                      onClick={() => handleDeleteGift(gift.id)}
                      text="Delete"
                      className="bg-red-500"
                    />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default GfitManagemernt;
