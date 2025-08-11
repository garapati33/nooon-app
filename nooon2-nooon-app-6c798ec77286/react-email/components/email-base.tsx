import {
  Body,
  Container,
  Head,
  Html,
  Img,
  Link,
  Preview,
  Tailwind,
  Text,
} from "@react-email/components";
import { ReactNode } from "react";
import { imagePath } from "../utils/imagePath";

type EmailBaseProps = {
  children: ReactNode;
  preview: string;
};

export function EmailBase(props: EmailBaseProps) {
  const { children, preview } = props;

  return (
    <Tailwind
      config={{
        theme: {
          extend: {
            colors: {
              green: "#8159b3",
              gray: "#F0F2F4",
              pink: "#EF7045",
              foreground: "#5A626B",
            },
          },
        },
      }}
    >
      <Html>
        <Head></Head>
        <Preview>{preview}</Preview>
        <Body className="bg-gray m-0 mt-12 p-0" style={{ fontFamily: "Arial" }}>
          <Container className="bg-green p-8">
            <Img
              src={imagePath()}
              width="160"
              height="28"
              alt="Nooon Lifes Logo"
              className="mx-auto object-contain"
            />
          </Container>
          <Container className="bg-white px-4 py-8">{children}</Container>
          <Container className="bg-green p-8 text-center">
            <Link href="https://nooon.life/" className="text-white">
              www.nooon.life
            </Link>
          </Container>
          <Container className="w-full text-center">
            <Text className="font-bold">
              © {new Date().getFullYear()} Nooon Life Oyab. All rights
              reserved.
            </Text>
            <Text className="text-foreground">
              The message was sent on behalf of: Nooon Life Oyab its registered
              office in Särkiniementie 19B/31, 00210, Helsinki, Finland, EU-VAT
              number: FI33883428.
            </Text>
          </Container>
        </Body>
      </Html>
    </Tailwind>
  );
}
