import {
  Card,
  CardContent,
  Typography,
  TextField,
  Box,
  Divider,
} from '@mui/material';
import RouteIcon from '@mui/icons-material/Route';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';

interface DistancePriceCardProps {
  distanceKm: number;
  pricePerKm: number;
  totalPrice: number;
  onPricePerKmChange: (value: number) => void;
  hasPoints: boolean;
  routeLoading?: boolean;
}

export function DistancePriceCard({
  distanceKm,
  pricePerKm,
  totalPrice,
  onPricePerKmChange,
  hasPoints,
  routeLoading = false,
}: DistancePriceCardProps) {
  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <RouteIcon color="primary" />
          Route Details
        </Typography>
        <Divider sx={{ mb: 2 }} />

        {hasPoints ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Box>
              <Typography variant="body2" color="text.secondary">
                Distance (road route)
              </Typography>
              <Typography variant="h5" fontWeight="bold" color="primary">
                {routeLoading ? '…' : `${distanceKm.toFixed(2)} km`}
              </Typography>
            </Box>

            <TextField
              label="Price per km (€)"
              type="number"
              value={pricePerKm}
              onChange={(e) => onPricePerKmChange(parseFloat(e.target.value) || 0)}
              inputProps={{ min: 0, step: 0.1 }}
              size="small"
              fullWidth
            />

            <Box>
              <Typography variant="body2" color="text.secondary">
                Total price
              </Typography>
              <Typography variant="h4" fontWeight="bold" color="success.main" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <AttachMoneyIcon />
                {totalPrice.toFixed(2)}
              </Typography>
            </Box>
          </Box>
        ) : (
          <Typography color="text.secondary" variant="body2">
            Click on the map to select start and end points.
          </Typography>
        )}
      </CardContent>
    </Card>
  );
}
