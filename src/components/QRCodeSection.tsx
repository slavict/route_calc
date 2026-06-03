import { Card, CardContent, Typography, Box, Button } from '@mui/material';
import { QRCodeSVG } from 'qrcode.react';
import QrCode2Icon from '@mui/icons-material/QrCode2';
import DownloadIcon from '@mui/icons-material/Download';

interface QRCodeSectionProps {
  stripeUrl: string;
  amount: number;
  distanceKm: number;
  visible: boolean;
}

export function QRCodeSection({ stripeUrl, amount, distanceKm, visible }: QRCodeSectionProps) {
  if (!visible) return null;

  // Build Stripe payment URL - append amount for your backend to use if needed
  const paymentUrl = new URL(stripeUrl);
  paymentUrl.searchParams.set('amount', amount.toFixed(2));
  paymentUrl.searchParams.set('distance_km', distanceKm.toFixed(2));
  const urlString = paymentUrl.toString();

  const handleDownload = () => {
    const svg = document.getElementById('payment-qr')?.querySelector('svg');
    if (!svg) return;
    const svgData = new XMLSerializer().serializeToString(svg);
    const blob = new Blob([svgData], { type: 'image/svg+xml' });
    const link = document.createElement('a');
    link.download = `payment-qr-${amount.toFixed(2)}.svg`;
    link.href = URL.createObjectURL(blob);
    link.click();
    URL.revokeObjectURL(link.href);
  };

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <QrCode2Icon color="primary" />
          Scan to Pay
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Scan the QR code to complete payment via Stripe
        </Typography>
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
          <Box
            id="payment-qr"
            sx={{
              p: 2,
              bgcolor: 'white',
              borderRadius: 2,
              border: '1px solid',
              borderColor: 'divider',
            }}
          >
            <QRCodeSVG
              value={urlString}
              size={200}
              level="M"
              includeMargin
            />
          </Box>
          <Button
            variant="outlined"
            startIcon={<DownloadIcon />}
            onClick={handleDownload}
            size="small"
          >
            Download QR
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
}
