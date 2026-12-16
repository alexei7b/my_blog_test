import React from "react";

import { useSelector } from "react-redux";
import { SideBlock } from "./SideBlock";
import ListItem from "@mui/material/ListItem";
import ListItemAvatar from "@mui/material/ListItemAvatar";
import Avatar from "@mui/material/Avatar";
import ListItemText from "@mui/material/ListItemText";
import Divider from "@mui/material/Divider";
import List from "@mui/material/List";
import Skeleton from "@mui/material/Skeleton";

export const CommentsBlock = ({ items = [], children, isLoading = true }) => {
  const userData = useSelector(state => state.auth.data);
  return (
    <SideBlock title="Comments">

      <List>
        {
          isLoading ? ([...Array(5)].map((_, index) => (
            <ListItem alignItems="flex-start" key={index}>
              <ListItemAvatar>
                <Skeleton variant="circular" width={40} height={40} />
              </ListItemAvatar>
              <ListItemText
                primary={<Skeleton width={120} />}
                secondary={<Skeleton width={230} />} />
            </ListItem>
          ))
          ) : items.length > 0 ? (items.map((obj, index) => (
            <React.Fragment key={obj?._id || index}>
              <ListItem alignItems="flex-start">
                <ListItemAvatar>
                  <Avatar
                    alt={obj.user?.fullName || "User"}
                    src={obj.user?.avatarUrl
                      ? `http://localhost:4444${obj.user.avatarUrl}`
                      : undefined
                    } />
                </ListItemAvatar>
                <ListItemText
                  primary={obj.user?.fullName || "Unknown user"}
                  secondary={obj.text}
                />
              </ListItem>
              <Divider variant="inset" component="li" />
            </React.Fragment>
          ))
          ) : (
            <ListItem alignItems="flex-start">
              <ListItemText
                secondary="No comments. Be first!"
              />
            </ListItem>
          )}
      </List>

      {children}
    </SideBlock>
  );
};
