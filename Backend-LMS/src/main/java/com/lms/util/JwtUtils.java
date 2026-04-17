package com.lms.util;

import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.security.Key;
import java.util.Date;
import java.util.function.Function;

@Component
public class JwtUtils {

    @Value("${jwt.secret}")
    private String SECRET_KEY;

    @Value("${jwt.accessExpirationMs}")
    private long ACCESS_EXPIRATION_MS;

    @Value("${jwt.refreshExpirationMs}")
    private long REFRESH_EXPIRATION_MS;

    private Key getSigningKey() {
        // ensure secret bytes length is valid for HMAC
        return Keys.hmacShaKeyFor(SECRET_KEY.getBytes());
    }

    // Generic extractor with safe parsing
    private Claims extractAllClaims(String token) throws JwtException {
        return Jwts.parserBuilder()
                .setSigningKey(getSigningKey())
                .build()
                .parseClaimsJws(token)
                .getBody();
    }

    public <T> T extractClaim(String token, Function<Claims, T> claimsResolver) throws JwtException {
        final Claims claims = extractAllClaims(token);
        return claimsResolver.apply(claims);
    }

    public String extractUsername(String token) throws JwtException {
        return extractClaim(token, Claims::getSubject);
    }

    public Date extractExpiration(String token) throws JwtException {
        return extractClaim(token, Claims::getExpiration);
    }

    private boolean isTokenExpired(String token) {
        try {
            return extractExpiration(token).before(new Date());
        } catch (JwtException e) {
            // treat parse errors as expired/invalid
            return true;
        }
    }

    // Generate Access Token (short lived)
    public String generateAccessToken(String username) {
        return createToken(username, ACCESS_EXPIRATION_MS);
    }

    // Generate Refresh Token (long lived)
    public String generateRefreshToken(String username) {
        return createToken(username, REFRESH_EXPIRATION_MS);
    }

    private String createToken(String subject, long expirationMs) {
        Date now = new Date();
        Date expiry = new Date(now.getTime() + expirationMs);

        return Jwts.builder()
                .setSubject(subject)
                .setIssuedAt(now)
                .setExpiration(expiry)
                .signWith(getSigningKey(), SignatureAlgorithm.HS256)
                .compact();
    }

    // Validate token against UserDetails (returns false if invalid)
    public boolean validateToken(String token, UserDetails userDetails) {
        try {
            final String username = extractUsername(token);
            return username.equals(userDetails.getUsername()) && !isTokenExpired(token);
        } catch (JwtException e) {
            return false;
        }
    }

    // Validate raw token (no UserDetails) - useful for refresh token validation before DB checks
    public boolean isTokenWellFormedAndNotExpired(String token) {
        try {
            return !isTokenExpired(token);
        } catch (Exception e) {
            return false;
        }
    }
}
