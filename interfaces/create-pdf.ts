export interface CreatePdfProps {
    pageSize?: {
        width: number;
        height: number;
    };
    pageMargins?: number[];
    info?: {
        title: string;
        author: string;
    };
    styles?: { [key: string]: any; };
    content: any;
}