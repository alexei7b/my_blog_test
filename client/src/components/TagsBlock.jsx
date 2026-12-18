import React from "react";

import { Link } from "react-router-dom";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import TagIcon from "@mui/icons-material/Tag";
import ListItemText from "@mui/material/ListItemText";
import Skeleton from "@mui/material/Skeleton";

import { SideBlock } from "./SideBlock";

export const TagsBlock = ({ items, isLoading = true }) => {
  return (
    <SideBlock title="Tags">
      <List>
        {(isLoading ? [...Array(5)] : items).map((tag, i) => (
          <ListItem disablePadding key={isLoading ? i : tag.name}>
            <ListItemButton
              component={isLoading ? "div" : Link}
              to={isLoading ? undefined : `/tags/${tag.name}`}
            >
              <ListItemIcon>
                <TagIcon />
              </ListItemIcon>

              {isLoading ? (
                <Skeleton width={100} />
              ) : (
                <ListItemText primary={tag.name} />
              )}
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </SideBlock>
  );
};
