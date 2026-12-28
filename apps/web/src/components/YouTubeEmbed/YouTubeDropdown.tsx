import { t } from "@lingui/core/macro";
import { Link2, MoreHorizontal, Pencil, Trash2 } from "lucide-react";

import { useModal } from "~/providers/modal";
import Dropdown from "../Dropdown";

interface YouTubeDropdownProps {
  url: string;
  title: string;
  onConvertToLink: () => void;
  onDelete: () => void;
  onUpdate: (url: string, title: string) => void;
}

const YouTubeDropdown = ({
  url,
  title,
  onConvertToLink,
  onDelete,
  onUpdate,
}: YouTubeDropdownProps) => {
  const { openModal, setModalState } = useModal();

  const handleEdit = () => {
    setModalState("EDIT_YOUTUBE", {
      url,
      title,
      onSave: onUpdate,
    });
    openModal("EDIT_YOUTUBE");
  };

  return (
    <Dropdown
      items={[
        {
          label: t`Edit`,
          action: handleEdit,
          icon: <Pencil className="h-4 w-4 text-secondary" aria-hidden="true" />,
        },
        {
          label: t`Convert to link`,
          action: onConvertToLink,
          icon: <Link2 className="h-4 w-4 text-secondary" aria-hidden="true" />,
        },
        {
          label: t`Delete`,
          action: onDelete,
          danger: true,
          icon: <Trash2 className="h-4 w-4" aria-hidden="true" />,
        },
      ]}
    >
      <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
    </Dropdown>
  );
};

export default YouTubeDropdown;
