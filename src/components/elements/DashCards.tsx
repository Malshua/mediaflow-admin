"use client";
import { moneyFormat, moneyFormat2 } from "@/utilities/helpers";
import { ReactNode } from "react";
import { HiOutlineHand } from "react-icons/hi";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";

type CardsType = {
  title: string;
  amount?: number | undefined;
  icon?: ReactNode;
  bg_color?: string;
  href?: string;
};

const DashCards = ({ title, amount, icon, bg_color, href }: CardsType) => {
  const router = useRouter();

  const handleClick = () => {
    if (href) {
      router.push(href);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      whileHover={{
        scale: 1.03,
        y: -5,
        transition: { duration: 0.2 }
      }}
      whileTap={{ scale: 0.98 }}
      onClick={handleClick}
      className={`border rounded-lg p-6 flex flex-col gap-3 bg-gradient-to-tr from-purple-950 via-fuchsia-900 to-purple-800 shadow-md hover:shadow-xl transition-shadow ${
        href ? "cursor-pointer" : ""
      }`}
    >
      <div className="flex justify-between items-center text-white">
        <h2 className="text-sm md:text-base font-medium">{title}</h2>
        <motion.div
          className={`p-1 md:p-2 rounded-full bg-${bg_color}`}
          style={{ backgroundColor: bg_color }}
          whileHover={{ rotate: 360 }}
          transition={{ duration: 0.6 }}
        >
          {icon}
        </motion.div>
      </div>
      <div className="flex flex-col gap-1">
        <motion.p
          className="text-lg text-white font-semibold"
          initial={{ scale: 0.8 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, duration: 0.3 }}
        >
          {moneyFormat2(amount ?? 0)}
        </motion.p>
      </div>
    </motion.div>
  );
};
export default DashCards;
