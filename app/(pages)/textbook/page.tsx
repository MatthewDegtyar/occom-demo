"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

import { API_BASE_URL as API} from "../../../lib/config";

function Content() {
  const params = useSearchParams();
  const isbn13 = params.get("isbn13");

  const defaultTextbookData: any = {
    amazon_link:
      "https://www.amazon.com/Social-Work-Policy-Practice-Community/dp/179354087X",
    currency: null,
    price: "$117.95",
    price_used: null,
    price_parsed: null,
    strike_price: null,
    strike_price_parsed: null,
    price_saving: null,
    old_price: null,
    old_price_parsed: null,
    details: {
      Publisher: "Cognella Academic Publishing",
      "Publication date": "June 17, 2021",
      Language: "English",
      "Print length": "358 pages",
      "ISBN-10": "179354087X",
      "ISBN-13": "978-1793540874",
      "Item Weight": "1.56 pounds",
      Dimensions: "8 x 0.74 x 10 inches",
      "Best Sellers Rank":
        "#377,679 in Books (See Top 100 in Books)#509 in Social Work (Books)",
      "Customer Reviews": "4.6 out of 5 stars (24 ratings)",
    },
    scraped_title:
      "Social Work Policy Practice: Changing Our Community, Nation, and the World",
    scraped_authors: ["Jessica A Ritter"],
    scraped_discount: "-33%",
    editions: [
      {
        edition: "1st Edition",
        publication_date: "2014",
        isbn13: "978-0987654321",
        price: "$79.99",
      },
    ],
    paths: [],
    raw_paths: [],
  };

  const [data, setData] = useState<any>(defaultTextbookData);

  useEffect(() => {
    if (!isbn13) return;

    fetch(`http://localhost:8000/textbooks/isbn/${isbn13}`)
      .then((res) => res.json())
      .then(setData)
      .catch(() => setData(null));
  }, [isbn13]);

  return (
    <div className="p-6 flex flex-col items-center">
      <table className="w-full border-collapse border text-sm max-w-7xl">
        <tbody>
          <tr className="border">
            <td className="p-2 font-medium w-40">ISBN-13</td>
            <td className="p-2">{data?.details?.["ISBN-13"]}</td>
          </tr>

          {!data && (
            <tr className="border">
              <td className="p-2 font-medium">Result</td>
              <td className="p-2 text-red-600">Not found</td>
            </tr>
          )}

          {data && (
            <>
              <tr className="border">
                <td className="p-2 font-medium">Title</td>
                <td className="p-2">
                  {data.scraped_title || "Unknown title"}
                </td>
              </tr>

              <tr className="border">
                <td className="p-2 font-medium">Authors</td>
                <td className="p-2">
                  {data.scraped_authors?.join(", ") || "N/A"}
                </td>
              </tr>

              <tr className="border">
                <td className="p-2 font-medium">Amazon Link</td>
                <td className="p-2">
                  {data.amazon_link ? (
                    <a
                      className="text-blue-600 underline"
                      href={data.amazon_link}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      View on Amazon
                    </a>
                  ) : (
                    "N/A"
                  )}
                </td>
              </tr>

              <tr className="border">
                <td className="p-2 font-medium">Price</td>
                <td className="p-2">{data.price || "N/A"}</td>
              </tr>

              <tr className="border">
                <td className="p-2 font-medium">Other Editions</td>
                <td className="p-2">
                  {data.editions?.length ? (
                    <ul className="list-disc ml-4">
                      {data.editions.map((ed: any, i: number) => (
                        <li key={i}>
                          <span className="font-medium">{ed.edition}</span> –{" "}
                          {ed.publication_date} (ISBN-13: {ed.isbn13}, Price:{" "}
                          {ed.price})
                        </li>
                      ))}
                    </ul>
                  ) : (
                    "N/A"
                  )}
                </td>
              </tr>

              {data.details &&
                Object.entries(data.details).map(([key, value]) => (
                  <tr key={key} className="border">
                    <td className="p-2 font-medium">{key}</td>
                    <td className="p-2">{String(value)}</td>
                  </tr>
                ))}
            </>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<div className="p-6">Loading…</div>}>
      <Content />
    </Suspense>
  );
}
