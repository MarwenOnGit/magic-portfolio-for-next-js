"use client";

import { useRouter, usePathname } from "next/navigation";
import { Row, Text, Flex, Button } from "@once-ui-system/core";

interface TagFilterProps {
  tags: string[];
  activeTag: string | null;
}

export function TagFilter({ tags, activeTag }: TagFilterProps) {
  const pathname = usePathname();
  const router = useRouter();

  if (tags.length === 0) return null;

  const setTag = (tag: string | null) => {
    if (tag) {
      router.push(`${pathname}?tag=${encodeURIComponent(tag)}`);
    } else {
      router.push(pathname);
    }
  };

  return (
    <Row fillWidth paddingBottom="m" wrap gap="8" vertical="center">
      <Text variant="label-default-s" onBackground="neutral-weak">
        Filter:
      </Text>
      <Flex gap="8" wrap>
        <Button
          size="s"
          variant={activeTag === null ? "primary" : "secondary"}
          onClick={() => setTag(null)}
        >
          All
        </Button>
        {tags.map((tag) => (
          <Button
            key={tag}
            size="s"
            variant={activeTag === tag ? "primary" : "secondary"}
            onClick={() => setTag(activeTag === tag ? null : tag)}
          >
            {tag}
          </Button>
        ))}
      </Flex>
    </Row>
  );
}
