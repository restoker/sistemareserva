// import { urlToBase64 } from "../utils/Conversiones";
// import createPdf from "../utils/CreatePdf";

import { createPdf } from "./createPdf";

interface TicketPruebaStyles {
  header: {
    fontSize: number;
    bold: boolean;
    alignment: "center";
  };
  tHeaderLabel: {
    fontSize: number;
    alignment: "right";
  };
  tHeaderValue: {
    fontSize: number;
    bold: boolean;
  };
  tProductsHeader: {
    fontSize: number;
    bold: boolean;
  };
  tProductsBody: {
    fontSize: number;
  };
  tTotals: {
    fontSize: number;
    bold: boolean;
    alignment: "right";
  };
  tClientLabel: {
    fontSize: number;
    alignment: "right";
  };
  tClientValue: {
    fontSize: number;
    bold: boolean;
  };
  text: {
    fontSize: number;
    alignment: "center";
  };
  link: {
    fontSize: number;
    bold: boolean;
    margin: [number, number, number, number];
    alignment: "center";
  };
}

export const ticketPrueba = async (output: string, data: any) => {
  const content = [
    {
      text: "PRUEBA EXITOSA",
      style: "header",
      margin: [0, 10, 0, 0],
    },
  ];

  //estilos
  // generate a interface for this
  const styles: TicketPruebaStyles = {
    header: {
      fontSize: 9,
      bold: true,
      alignment: "center",
    },
    tHeaderLabel: {
      fontSize: 8,
      alignment: "right",
    },
    tHeaderValue: {
      fontSize: 8,
      bold: true,
    },
    tProductsHeader: {
      fontSize: 8.5,
      bold: true,
    },
    tProductsBody: {
      fontSize: 9,
    },
    tTotals: {
      fontSize: 9,
      bold: true,
      alignment: "right",
    },
    tClientLabel: {
      fontSize: 8,
      alignment: "right",
    },
    tClientValue: {
      fontSize: 8,
      bold: true,
    },
    text: {
      fontSize: 8,
      alignment: "center",
    },
    link: {
      fontSize: 8,
      bold: true,
      margin: [0, 0, 0, 4],
      alignment: "center",
    },
  };

  const response = await createPdf({ content, styles }, output);
  console.log(response);
  return response;
};

