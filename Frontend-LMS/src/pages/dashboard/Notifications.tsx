import DashboardLayout from "@/components/layout/DashboardLayout";
import NotificationPanel from "@/components/Notification/NotificationPanel";
import { useEffect, useState } from "react";

const Notifications = () => {
  const [userRole, setUserRole] = useState("student");

  useEffect(() => {
    const role = localStorage.getItem("role");
    if (role) setUserRole(role.toLowerCase());
  }, []);

  return (
    <DashboardLayout role={userRole as any}>
      <NotificationPanel />
    </DashboardLayout>
  );
};

export default Notifications;