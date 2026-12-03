import Head from "next/head";
import Portfolio from "components/Portfolio";

export default function IndexPage() {
  return (
    <>
      <Head>
        <title>Jonathan Buso · Low-poly portfolio</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="description" content="A hand-built low-poly archipelago: projects, archery, music production and writing." />
      </Head>
      <Portfolio />
    </>
  );
}
