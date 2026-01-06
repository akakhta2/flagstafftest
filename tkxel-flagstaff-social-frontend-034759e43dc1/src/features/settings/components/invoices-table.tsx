import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { format } from 'date-fns';

import { Chips, Table, Varients } from '../../../ui';
import { SubscriptionsAndPaymentResponse } from '../settings.types';
import toastHelper from '../../../lib/tostify.helper';

import Download from '../../../assets/images/svgs/download.svg';

enum InvoiceStatus {
    PAST_DUE = 'past_due',
    INCOMPLETE = 'incomplete',
    UNPAID = 'unpaid',
    SUCCEEDED = 'succeeded',
    PAID = 'paid',
}

const InvoiceStatusLabels: Record<InvoiceStatus, string> = {
    [InvoiceStatus.PAST_DUE]: 'Past due',
    [InvoiceStatus.INCOMPLETE]: 'Partially Paid',
    [InvoiceStatus.UNPAID]: 'Not Paid',
    [InvoiceStatus.SUCCEEDED]: 'Paid',
    [InvoiceStatus.PAID]: 'Paid',
};

const STATUS_VARIANTS: Record<string, Varients> = {
    [InvoiceStatus.INCOMPLETE]: 'warning',
    [InvoiceStatus.SUCCEEDED]: 'success',
    [InvoiceStatus.PAID]: 'success',
    [InvoiceStatus.UNPAID]: 'danger',
    [InvoiceStatus.PAST_DUE]: 'danger',
};

interface InvoicesTableProps {
    data: SubscriptionsAndPaymentResponse['invoices'];
}

const InvoicesTable = ({ data }: Readonly<InvoicesTableProps>) => {
    const [downloadingInvoices, setDownloadingInvoices] = useState<Set<string>>(
        new Set()
    );
    const timeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(
        undefined
    );

    const getStatusVariant = useCallback((status: string) => {
        return STATUS_VARIANTS[status] || 'primary';
    }, []);

    const onDownloadInvoice = useCallback(
        (invoice: SubscriptionsAndPaymentResponse['invoices'][0]) => {
            if (!invoice?.invoice_pdf) {
                toastHelper.error('Download link not available');
                return;
            }

            if (downloadingInvoices.has(invoice.invoice_no)) {
                toastHelper.info('Download already in progress');
                return;
            }

            setDownloadingInvoices((prev) =>
                new Set(prev).add(invoice.invoice_no)
            );

            try {
                const downloadUrl = invoice.invoice_pdf.trim();
                if (!downloadUrl || !downloadUrl.startsWith('http')) {
                    throw new Error('Invalid download URL');
                }

                const link = document.createElement('a');
                link.href = downloadUrl;

                if (downloadUrl.startsWith('http')) {
                    link.setAttribute('rel', 'noopener noreferrer');
                }

                let filename = `${invoice?.invoice_no || 'invoice'}.pdf`;
                try {
                    const url = new URL(downloadUrl);
                    const pathname = url.pathname;
                    if (pathname) {
                        const lastSegment = pathname.split('/').pop();
                        if (lastSegment && /\.(pdf)$/i.test(lastSegment)) {
                            filename = lastSegment;
                        }
                    }
                } catch {
                    console.warn('Could not parse URL, using default filename');
                }

                link.setAttribute('download', filename);
                link.style.display = 'none';
                link.dataset.invoiceId = invoice.invoice_no;

                document.body.appendChild(link);
                link?.click();

                if (timeoutRef.current) {
                    clearTimeout(timeoutRef.current);
                }

                timeoutRef.current = setTimeout(() => {
                    if (link?.parentNode) {
                        link?.remove();
                    }

                    setDownloadingInvoices((prev) => {
                        const newSet = new Set(prev);
                        newSet.delete(invoice.invoice_no);
                        return newSet;
                    });
                }, 150);
            } catch (error) {
                console.error('Error downloading invoice:', error);
                toastHelper.error(
                    error instanceof Error
                        ? error.message
                        : 'Failed to download invoice'
                );
                setDownloadingInvoices((prev) => {
                    const newSet = new Set(prev);
                    newSet.delete(invoice.invoice_no);
                    return newSet;
                });
            }
        },
        [downloadingInvoices]
    );

    useEffect(() => {
        return () => {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
        };
    }, []);

    const columns = useMemo(
        () => [
            {
                accessorKey: 'invoice_no',
                header: 'Invoice no#',
            },
            {
                accessorKey: 'date',
                header: 'Date',
                cell: ({ cell }) => {
                    const value = cell.getValue();
                    return value ? format(value, 'dd MMM yyyy') : '-';
                },
            },
            {
                accessorKey: 'purchase_type',
                header: 'Purchase Type',
                cell: ({ cell }) => {
                    const value = cell.getValue();
                    return value
                        ? value.charAt(0).toUpperCase() + value.slice(1)
                        : '-';
                },
            },
            {
                accessorKey: 'amount',
                header: 'Amount',
                cell: ({ cell }) => {
                    const value = cell.getValue();
                    return value ? `$${value}` : '$0.00';
                },
            },
            {
                accessorKey: 'status',
                header: 'Status',
                cell: ({ cell }) => {
                    const status = cell.getValue();
                    return (
                        <Chips
                            value={
                                InvoiceStatusLabels[status as InvoiceStatus] ||
                                status
                            }
                            variant={getStatusVariant(status)}
                        />
                    );
                },
            },
            {
                accessorKey: 'id',
                header: 'Actions',
                cell: ({ row }) => {
                    const invoice =
                        row.original as SubscriptionsAndPaymentResponse['invoices'][0];
                    const isDownloading = downloadingInvoices.has(
                        invoice.invoice_no
                    );

                    return (
                        <button
                            type="button"
                            className="p-1 hover:bg-gray-100 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center min-w-[40px] min-h-[40px]"
                            onClick={() => onDownloadInvoice(invoice)}
                            title="Download invoice"
                            disabled={!invoice?.invoice_pdf || isDownloading}
                        >
                            {isDownloading ? (
                                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-gray-900"></div>
                            ) : (
                                <img
                                    src={Download}
                                    alt="download"
                                    className="w-5 h-5"
                                />
                            )}
                        </button>
                    );
                },
            },
        ],
        [downloadingInvoices, getStatusVariant, onDownloadInvoice]
    );

    return (
        <div className="mt-6 overflow-x-auto">
            <Table
                showPagination={false}
                data={data ?? []}
                columns={columns}
                pageCount={1}
            />
        </div>
    );
};

export const MemoizedInvoicesTable = memo(InvoicesTable);
