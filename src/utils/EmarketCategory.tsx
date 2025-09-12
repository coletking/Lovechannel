import { FaCar, FaHome, FaMobileAlt, FaTshirt, FaChild, FaAppleAlt } from "react-icons/fa";
import { MdSportsSoccer, MdConstruction } from "react-icons/md";
import { GiFactory, GiRecycle } from "react-icons/gi";
import { IoMdSchool } from "react-icons/io";
import { BsTools } from "react-icons/bs";
import { RiTeamLine } from "react-icons/ri";
import { Link } from "react-router-dom";

export const categories = [
  { name: "Car, motor and car parts", icon: <FaCar /> },
  { name: "Accommodation and Housing", icon: <FaHome /> },
  { name: "Lands and Properties", icon: <FaHome /> },
  { name: "Electronics and house appliances", icon: <FaMobileAlt /> },
  { name: "Beauty & Fashion & Health", icon: <FaTshirt /> },
  { name: "Mother and Child", icon: <FaChild /> },
  { name: "Groceries", icon: <FaAppleAlt /> },
  { name: "Self development", icon: <IoMdSchool /> },
  { name: "House and garden", icon: <FaHome /> },
  { name: "Agricultural industry", icon: <GiFactory /> },
  { name: "Sports, arts, free time, camp, tourism", icon: <MdSportsSoccer /> },
  { name: "Equipments", icon: <BsTools /> },
  { name: "Hire and rentals", icon: <RiTeamLine /> },
  { name: "Employee Services", icon: <RiTeamLine /> },
  { name: "Employer", icon: <RiTeamLine /> },
  { name: "Recycle", icon: <GiRecycle /> },
  { name: "Transport", icon: <FaCar /> },
  { name: "Our in House delivery", icon: <FaCar /> },
];