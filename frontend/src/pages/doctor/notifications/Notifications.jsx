import { useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";

import NotificationTabs from "../../../components/doctor/notifications/NotificationTabs";
import NotificationSearch from "../../../components/doctor/notifications/NotificationSearch";
import NotificationCard from "../../../components/doctor/notifications/NotificationCard";
import NotificationEmpty from "../../../components/doctor/notifications/NotificationEmpty";

import { listDoctorNotifications, markAllDoctorNotificationsRead } from "../../../services/doctor/notificationService";
import Pagination from "../../../components/doctor/common/Pagination";

const PAGE_SIZE = 20;

const Notifications = ({ emptyState = false }) => {
  const [activeTab, setActiveTab] = useState("All");
  const [searchText, setSearchText] = useState("");
  const [page, setPage] = useState(1);
  const client = useQueryClient();
  const navigate = useNavigate();
  useEffect(() => { setPage(1); }, [activeTab, searchText]);
  const notificationQuery = useQuery({ queryKey: ["doctor-notifications", activeTab, searchText, page], queryFn: () => listDoctorNotifications({ category: activeTab === "All" ? "" : activeTab, search: searchText, page, page_size: PAGE_SIZE }), enabled: !emptyState, refetchInterval: 30000 });
  const total = notificationQuery.data?.total || 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  useEffect(() => { if (page > totalPages) setPage(totalPages); }, [page, totalPages]);
  const lastReadAttempt = useRef(0);
  const readAllMutation = useMutation({
    mutationFn: markAllDoctorNotificationsRead,
    onSuccess: () => {
      client.setQueriesData({ queryKey: ["doctor-notification-unread"] }, { count: 0 });
      client.invalidateQueries({ queryKey: ["doctor-notification-unread"] });
      client.invalidateQueries({ queryKey: ["doctor-notifications"] });
    },
  });
  const markAllRead = readAllMutation.mutate;
  useEffect(() => {
    if (emptyState || !notificationQuery.data?.unread_count || !notificationQuery.dataUpdatedAt) return;
    if (lastReadAttempt.current === notificationQuery.dataUpdatedAt) return;
    lastReadAttempt.current = notificationQuery.dataUpdatedAt;
    markAllRead();
  }, [emptyState, notificationQuery.data?.unread_count, notificationQuery.dataUpdatedAt, markAllRead]);
  const openNotification = (notification) => {
    if (notification.to) navigate(notification.to, { state: notification.state || undefined });
  };

  const visibleNotifications = useMemo(() => emptyState ? [] : notificationQuery.data?.items || [], [notificationQuery.data, emptyState]);

  return (
    <section className="w-full bg-white font-poppins">
      <div className="w-full rounded-2xl bg-himalayan-white p-3 640:p-5 1800:min-h-[1075px] 1800:px-6">
        <div className="flex w-full flex-col gap-3 640:gap-4 1800:flex-row 1800:items-center 1800:justify-between">
          <NotificationTabs activeTab={activeTab} onChange={setActiveTab} />
          <NotificationSearch value={searchText} onChange={setSearchText} />
        </div>

        <div className="mt-5 640:mt-7">
          {notificationQuery.isLoading && <p role="status">Loading notifications…</p>}
          {notificationQuery.isError && <p role="alert" className="text-red-700">{notificationQuery.error.message}</p>}
          {readAllMutation.isError && <p role="alert" className="text-red-700">{readAllMutation.error.message}</p>}
          {visibleNotifications.length > 0 ? (
            <div className="flex w-full flex-col gap-3 640:gap-4 1536:gap-[33px]">
              {visibleNotifications.map((notification) => (
                <NotificationCard
                  key={notification.id}
                  notification={notification}
                  onClick={() => openNotification(notification)}
                />
              ))}
            </div>
          ) : (
            <NotificationEmpty />
          )}
          {!emptyState && <Pagination page={page} pageSize={PAGE_SIZE} total={total} totalPages={totalPages} onPageChange={setPage} />}
        </div>
      </div>
    </section>
  );
};

export default Notifications;
